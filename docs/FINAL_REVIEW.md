# AuraGen AI — 5-Minute Final Review Script & Viva Q&A

## 5-Minute Demonstration Script
1. **Problem (0:00–0:45)**: Static financial forms overwhelm users; separate chatbots sit beside the form without fixing it. AuraGen AI is **Self-Healing Generative UI**.
2. **Financial Form & Telemetry (0:45–1:45)**: Open `http://localhost:3000/financial`, enter fictional values, enable monitoring, and show the WebSocket connection (`ws://127.0.0.1:8000/ws/telemetry`).
3. **Friction & Cognitive Load Score (1:45–2:30)**: Trigger sustained friction; explain the 0–100 score (rage clicks, hesitation, erratic cursor, validation errors) and section context.
4. **AI Generation, AST Security & Wizard (2:30–3:45)**: Show the adaptation proposal, accept it, and demonstrate the conversational wizard with **all previously entered answers preserved**, then restore the original form.
5. **Developer Workbench (3:45–5:00)**: Open `http://localhost:5173` (Review Mode) to show Prompt Intelligence, the 10-component Design System, and the controlled AST repair demo.

## Key Viva Questions & Answers
- **What does self-healing generative UI mean?** Detecting interaction friction and dynamically transforming the interface itself into a simpler guided flow while preserving user state.
- **Why WebSockets?** Low-latency bidirectional streaming for continuous telemetry and asynchronous AI adaptation proposals.
- **Why Babel AST validation?** To statically reject unsafe patterns (`eval`, `Function`, `dangerouslySetInnerHTML`, unapproved imports) and compile only allowlisted `@auragen/ui` components into a safe declarative tree.
- **How is state preserved?** Both the standard form and the conversational wizard read/write the same `FinancialFormProvider` React context.
- **Mock vs. Live mode?** `AURAGEN_MOCK=1` runs deterministic offline previews without API keys; Live mode uses `OPENAI_API_KEY` on the backend only.
