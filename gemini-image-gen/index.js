import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import os from "os";
import { z } from "zod";

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  process.stderr.write("GEMINI_API_KEY environment variable is required\n");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const server = new McpServer({
  name: "gemini-image-gen",
  version: "1.0.0",
});

// Try Imagen 4.0 first (highest quality), fallback to Gemini 2.5 Flash Image
async function generateWithImagen(prompt, aspectRatio) {
  const response = await ai.models.generateImages({
    model: "imagen-4.0-generate-001",
    prompt,
    config: {
      numberOfImages: 1,
      aspectRatio: aspectRatio || "1:1",
    },
  });

  if (!response.generatedImages || response.generatedImages.length === 0) {
    throw new Error("No image generated from Imagen 4.0");
  }

  return Buffer.from(response.generatedImages[0].image.imageBytes, "base64");
}

async function generateWithGeminiFlash(prompt, aspectRatio) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: [
      {
        role: "user",
        parts: [{ text: `Generate an image: ${prompt}. Aspect ratio: ${aspectRatio || "1:1"}` }],
      },
    ],
    config: {
      responseModalities: ["image", "text"],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (!parts) throw new Error("No response parts");

  const imagePart = parts.find((p) => p.inlineData);
  if (!imagePart) throw new Error("No image in response");

  return Buffer.from(imagePart.inlineData.data, "base64");
}

server.tool(
  "generate_image",
  "Generate an image using Google Gemini. Returns the file path of the saved PNG image.",
  {
    prompt: z.string().describe("The image description / generation prompt"),
    aspectRatio: z
      .enum(["1:1", "3:4", "4:3", "9:16", "16:9"])
      .optional()
      .default("1:1")
      .describe(
        'Aspect ratio for the generated image. One of: "1:1", "3:4", "4:3", "9:16", "16:9". Defaults to "1:1".'
      ),
  },
  async ({ prompt, aspectRatio }) => {
    try {
      let buffer;
      let usedModel;

      // Try Imagen 4.0 first
      try {
        buffer = await generateWithImagen(prompt, aspectRatio);
        usedModel = "imagen-4.0-generate-001";
      } catch (e) {
        // Fallback to Gemini 2.5 Flash Image
        buffer = await generateWithGeminiFlash(prompt, aspectRatio);
        usedModel = "gemini-2.5-flash-image";
      }

      // Save to temp directory
      const timestamp = Date.now();
      const sanitized = prompt
        .substring(0, 40)
        .replace(/[^a-zA-Z0-9]/g, "_")
        .replace(/_+/g, "_")
        .toLowerCase();
      const filename = `gemini_${sanitized}_${timestamp}.png`;
      const outputDir = path.join(os.tmpdir(), "gemini-images");

      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const filePath = path.join(outputDir, filename);
      fs.writeFileSync(filePath, buffer);

      return {
        content: [
          {
            type: "text",
            text: `Image generated successfully!\nModel: ${usedModel}\nFile: ${filePath}\nPrompt: ${prompt}\nAspect Ratio: ${aspectRatio || "1:1"}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error generating image: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  process.stderr.write(`Fatal error: ${error}\n`);
  process.exit(1);
});
