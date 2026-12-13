# AuraGen AI — System Architecture

## End-to-End Pipeline
User interaction → Telemetry → Cognitive score → Context analysis → LangChain generation → AST validation → Safe compilation → WebSocket proposal → Dynamic rendering → Conversational wizard → State preservation.

```mermaid
flowchart LR
  U[User Interaction] --> T[Telemetry Collector]
  T -->|ws://127.0.0.1:8000/ws/telemetry| GW[WebSocket Gateway]
  GW --> CLS[Cognitive Load & Temporal Engine]
  CLS --> CTX[Section Context Analyzer]
  CTX -->|Sustained Friction| LLM[LangChain / Mock Code-Gen]
  LLM --> AST[Babel AST & Output Contract Validator]
  AST -->|Invalid| REP[Bounded Repair Loop max 2]
  REP --> LLM
  AST -->|Valid| COMP[Safe Declarative Compiler]
  COMP -->|WS Proposal| REN[Next.js Dynamic Renderer]
  REN -->|User Consent| WIZ[Conversational Financial Wizard]
  WIZ <-->|Shared State| FORM[Standard Financial Form]
```

## Sequence Diagram
```mermaid
sequenceDiagram
  participant User
  participant Client as Next.js Adaptive Client
  participant WS as Backend WebSocket Gateway
  participant AI as Code-Gen + AST Validator
  User->>Client: Interacts with Financial Form
  Client->>WS: Sanitized telemetry (no field values)
  WS->>WS: Compute Cognitive Load Score (0-100)
  WS->>AI: Trigger generation on sustained friction
  AI->>AI: Validate JSX via Babel AST + compile safe tree
  AI-->>WS: Validated component tree + wizardPlan
  WS-->>Client: Adaptation proposal
  User->>Client: Accepts proposal
  Client->>Client: Morphs to Conversational Wizard (preserves state)
```
