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

## 설치 및 연동 가이드

### Step 1. 레포 클론 및 의존성 설치

```bash
git clone https://github.com/tmdwls2805/ai-design-toolkit-mcp.git
cd ai-design-toolkit-mcp/gemini-image-gen
npm install
```

### Step 2. 환경변수 설정

```bash
cp gemini-image-gen/.env.example gemini-image-gen/.env
```

`.env` 파일을 열고 값을 입력합니다:

```env
# Gemini API 키 (필수)
GEMINI_API_KEY=your_gemini_api_key_here

# Figma 파일 URL (작업할 Figma 파일 주소)
FIGMA_FILE_URL=https://www.figma.com/design/your_file_key/your_file_name
```

| 환경변수 | 설명 | 발급처 |
|---------|------|-------|
| `GEMINI_API_KEY` | Google Gemini API 키 | [Google AI Studio](https://aistudio.google.com/apikey) |
| `FIGMA_FILE_URL` | 작업할 Figma 디자인 파일 URL | Figma에서 파일 열고 URL 복사 |

### Step 3. Claude Code에 Gemini MCP 서버 등록

`~/.mcp.json` 파일을 생성하거나 편집합니다:

```json
{
  "mcpServers": {
    "gemini-image": {
      "command": "node",
      "args": ["<클론한 경로>/gemini-image-gen/index.js"]
    }
  }
}
```

> `<클론한 경로>`를 실제 경로로 변경하세요.
> 예: `/Users/username/ai-design-toolkit-mcp`
>
> API 키는 `.env` 파일에서 자동으로 읽히므로 `~/.mcp.json`에 키를 넣지 않아도 됩니다.

### Step 4. Claude Code에 Figma 플러그인 연결

Figma MCP는 Claude Code 공식 플러그인으로 제공됩니다.

#### 4-1. Figma 플러그인 활성화

Claude Code 실행 후 `/mcp` 명령어를 입력하거나, `~/.claude/settings.json`에 아래를 추가합니다:

```json
{
  "enabledPlugins": {
    "figma@claude-plugins-official": true
  }
}
```

#### 4-2. Figma 계정 인증

Claude Code에서 Figma 도구를 처음 사용하면 OAuth 인증 창이 열립니다.
Figma 계정으로 로그인하여 권한을 승인하면 연동이 완료됩니다.

#### 4-3. Figma 파일 접근

Claude Code에 Figma 파일 URL을 전달하면 자동으로 해당 파일에 접근합니다:

```
이 피그마 파일에서 작업해줘: https://www.figma.com/design/xxxxx/파일이름?node-id=0-1
```

Figma MCP가 제공하는 도구들:

| 도구 | 설명 |
|-----|------|
| `get_design_context` | 디자인 노드의 코드/스크린샷/메타데이터 가져오기 |
| `get_screenshot` | 특정 노드의 스크린샷 캡처 |
| `get_metadata` | 노드 구조 (이름, 위치, 크기) 조회 |
| `use_figma` | Figma Plugin API로 디자인 생성/수정/삭제 |
| `upload_assets` | 이미지를 Figma 파일에 업로드 |

### Step 5. 연동 확인

Claude Code를 재시작한 뒤, 아래 명령어로 MCP 서버 상태를 확인합니다:

```
/mcp
```

`gemini-image`와 `figma` 서버가 모두 연결되어 있으면 설정 완료입니다.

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
2. Figma에서 기존 공유 이미지 템플릿 복사 (`get_design_context` → `use_figma`)
3. 생성된 이미지를 Figma에 업로드 (`upload_assets`)
4. 텍스트, 레이아웃, 그라데이션 오버레이 조정 (`use_figma`)
5. 완성된 카카오톡/메시지 공유 이미지 확보

### 예시 프롬프트

```
1. "이 피그마 파일에서 앱 공유 이미지를 복사해서, 4060세대 사진을 넣어서 새 버전 만들어줘"
2. "Gemini로 따뜻한 분위기의 사진 생성하고, 피그마 공유 이미지에 배경으로 넣어줘"
3. "피그마에서 텍스트 크기 키우고 그라데이션 오버레이 추가해줘"
```

## 기술 스택

- Node.js (ES Modules)
- [dotenv](https://www.npmjs.com/package/dotenv) - 환경변수 관리
- [@google/genai](https://www.npmjs.com/package/@google/genai) - Google Generative AI SDK
- [@modelcontextprotocol/sdk](https://www.npmjs.com/package/@modelcontextprotocol/sdk) - MCP Server SDK
- [Figma MCP](https://developers.figma.com/docs/figma-mcp-server/) - Figma 공식 플러그인

## 트러블슈팅

| 증상 | 원인 | 해결 |
|-----|------|------|
| `GEMINI_API_KEY environment variable is required` | `.env` 파일 누락 또는 키 미입력 | `.env.example`을 복사하여 `.env` 생성 후 키 입력 |
| `models/imagen-4.0 is not found` | Gemini API 키에 Imagen 접근 권한 없음 | 자동으로 Gemini 2.5 Flash Image로 폴백됨 |
| Figma 도구가 안 보임 | Figma 플러그인 미활성화 | `~/.claude/settings.json`에서 플러그인 활성화 |
| Figma OAuth 인증 실패 | 브라우저 팝업 차단 | 팝업 허용 후 재시도 |
| `/mcp`에서 gemini-image 연결 안됨 | `~/.mcp.json` 경로 오류 | `args`의 `index.js` 절대 경로 확인 |
