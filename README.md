# AuraGen AI — Self-Healing Generative UI

AuraGen AI is an adaptive React/Next.js interface system that detects user interaction friction in real time, computes a Cognitive Load Score, and transforms complex workflows (demonstrated on a 5-section, 18-field financial application) into a personalized, step-by-step conversational wizard while preserving all user-entered state.

## Four Core Modules
1. **Behavioral Friction Engine (`adaptive-client/src/telemetry/`, `backend/src/friction/`)**: Tracks cursor velocity/erratic movement, rage clicks, hesitation, and validation errors, computing a 0–100 Cognitive Load Score with temporal smoothing and section context.
2. **Real-Time WebSocket Gateway (`backend/src/realtime/telemetryGateway.js`)**: Streams sanitized telemetry over `ws://127.0.0.1:8000/ws/telemetry` with heartbeat, rate limiting, and reconnection backoff.
3. **Code-Gen Agent & Design System (`backend/src/prompts/`, `backend/src/design-system/`, `backend/src/server/langchainAdapter.js`)**: Builds intent-aware prompts from 10 approved `@auragen/ui` component contracts, supports deterministic mock mode (`AURAGEN_MOCK=1`) and OpenAI/LangChain live mode, and performs bounded automatic repair.
4. **AST Security & Dynamic Renderer (`backend/src/prompts/jsxValidator.js`, `backend/src/compiler/componentCompiler.js`, `adaptive-client/src/renderer/`)**: Validates JSX via `@babel/parser`, compiles approved nodes into a safe declarative tree, and renders them with React Suspense, ErrorBoundary, and full state preservation.

## Quick Start (Windows PowerShell)
1. **Install, test, and build all packages:**
   ```powershell
   .\Setup.ps1
   ```
2. **Start all services in Mock Mode (no API key required):**
   ```powershell
   .\Start-AuraGen.ps1
   ```
   To run in Live Mode with an OpenAI key:
   ```powershell
   $env:OPENAI_API_KEY="sk-..."
   .\Start-AuraGen.ps1 -Live
   ```

## Local Endpoints
- **Main Application:** http://localhost:3000
- **Financial Form:** http://localhost:3000/financial
- **Review Workbench:** http://localhost:5173
- **Backend Health:** http://127.0.0.1:8000/api/health
- **WebSocket Telemetry:** ws://127.0.0.1:8000/ws/telemetry

## Testing Commands
- `npm.cmd --prefix backend test` (107 unit/integration tests)
- `npm.cmd --prefix adaptive-client test` (264 unit tests)
- `npm.cmd --prefix adaptive-client run test:e2e` (23 Playwright E2E tests)
- `npm.cmd --prefix adaptive-client run build` (Next.js production build)
- `npm.cmd --prefix review-frontend run build` (Vite production build)
