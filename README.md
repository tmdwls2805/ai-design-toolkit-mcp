# AI Design Toolkit MCP

Claude Code에서 사용하는 AI 디자인 도구 MCP 서버 모음입니다.

Gemini (이미지 생성) + Figma (디자인 편집) + Claude Code를 연동하여 AI 기반 디자인 워크플로우를 구성합니다.

## 구성

| MCP 서버 | 설명 | 모델 |
|---------|------|------|
| **gemini-image-gen** | AI 이미지 생성 | Imagen 4.0 (1순위) → Gemini 2.5 Flash Image (폴백) |
| **Figma** | 디자인 읽기/쓰기 | Claude 공식 Figma 플러그인 |

## 워크플로우

```
Claude Code → Gemini MCP (이미지 생성)
           → Figma MCP (디자인 읽기/편집/에셋 업로드)
           → 완성된 디자인 in Figma
```

## 설치

### 1. 의존성 설치

```bash
cd gemini-image-gen
npm install
```

### 2. 환경변수 설정

```bash
cp gemini-image-gen/.env.example gemini-image-gen/.env
```

`.env` 파일에 Gemini API 키를 입력합니다:

```
GEMINI_API_KEY=your_gemini_api_key_here
```

> Gemini API 키는 [Google AI Studio](https://aistudio.google.com/apikey)에서 발급받을 수 있습니다.

### 3. Claude Code MCP 서버 등록

`~/.mcp.json` 파일에 아래 설정을 추가합니다:

```json
{
  "mcpServers": {
    "gemini-image": {
      "command": "node",
      "args": ["<path-to-repo>/gemini-image-gen/index.js"],
      "env": {
        "GEMINI_API_KEY": "<your-gemini-api-key>"
      }
    }
  }
}
```

> `<path-to-repo>`를 실제 클론한 경로로 변경하세요.

### 4. Figma 연동

Figma MCP는 Claude Code 공식 플러그인으로 제공됩니다.

1. Claude Code 설정에서 Figma 플러그인 활성화
2. Figma 계정 OAuth 인증
3. Figma 파일 URL을 Claude Code에 전달하여 사용

## gemini-image-gen

### 기능

- `generate_image` - 프롬프트 기반 AI 이미지 생성
  - **Imagen 4.0** (최고 품질) 우선 시도
  - 실패 시 **Gemini 2.5 Flash Image**로 자동 폴백
  - 지원 비율: `1:1`, `3:4`, `4:3`, `9:16`, `16:9`

### 사용 예시 (Claude Code에서)

```
이미지 생성해줘: 한국 4060세대가 카페에서 즐겁게 대화하는 모습, 16:9 비율
```

## 활용 사례

### Figma 공유 이미지 제작

1. Gemini로 사진 이미지 생성
2. Figma에서 기존 공유 이미지 템플릿 복사
3. 생성된 이미지를 Figma에 업로드
4. 텍스트, 레이아웃, 그라데이션 오버레이 조정
5. 완성된 카카오톡/메시지 공유 이미지 확보

## 기술 스택

- Node.js (ES Modules)
- [@google/genai](https://www.npmjs.com/package/@google/genai) - Google Generative AI SDK
- [@modelcontextprotocol/sdk](https://www.npmjs.com/package/@modelcontextprotocol/sdk) - MCP Server SDK
- [Figma MCP](https://developers.figma.com/docs/figma-mcp-server/) - Figma 공식 플러그인
