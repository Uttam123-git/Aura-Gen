export const PROJECT_INFO = {
  name: "AuraGen",
  tagline: "From Natural Language to Intelligent Interfaces.",
  subtitle: "AI-Powered Adaptive UI Generation System",
  developer: "Bhasuru Uttej",
  role: "Role 1 — Design System and Prompt Engineering (Backend)",
  branch: "Uttej",
  repositoryUrl: "https://github.com/Uttam123-git/Aura-Gen",
  handoverDate: "November 24, 2026",
};

export const DEMO_PROMPTS = [
  {
    id: "wizard-registration",
    label: "1. Three-Step Registration + Checkbox",
    tag: "Multi-step & Consent",
    prompt:
      "Create a three-step registration form with a progress indicator and checkbox.",
    highlight:
      "Demonstrates multi_step, progress, form, and agreement intent detection with Stepper + Button dependency resolution.",
  },
  {
    id: "chat-interface",
    label: "2. Chat Conversation Interface",
    tag: "Conversational UI",
    prompt: "Create a chat conversation interface with messages.",
    highlight:
      "Detects conversation intent and recommends ChatBubble, TextInput, and Button.",
  },
  {
    id: "dashboard-progress",
    label: "3. Dashboard Card + Progress",
    tag: "Content & Progress",
    prompt:
      "Create a dashboard with a summary card and completion progress.",
    highlight:
      "Combines content (Card) and progress (ProgressBar) intents for dashboard layouts.",
  },
  {
    id: "negation-form",
    label: "4. Registration Form (Without Checkbox)",
    tag: "Negation Awareness",
    prompt: "Create a registration form, without checkbox.",
    highlight:
      "Tests local clause-level negation detection: omits Checkbox while keeping Label, TextInput, and Button.",
  },
  {
    id: "detailed-student-form",
    label: "5. Detailed Student Registration Form",
    tag: "High Prompt Quality",
    prompt:
      "Create a responsive registration form for students with email, password, validation and submit button.",
    highlight:
      "Meets all 6 heuristic criteria (objective, audience, components, behavior, design, detail) for a 100/100 score.",
  },
  {
    id: "vague-page",
    label: "6. Vague Prompt ('Create a page.')",
    tag: "Low Prompt Quality",
    prompt: "Create a page.",
    highlight:
      "Demonstrates low heuristic quality score (20/100) and actionable suggestions for missing requirements.",
  },
];

export const ARCHITECTURE_STAGES = [
  {
    id: "request",
    step: "01",
    title: "Natural-Language Request",
    module: "POST /api/generate & POST /api/analyze",
    summary:
      "Accepts validated JSON containing only a nonempty request string (up to 5,000 characters, 16 KB max body).",
    details:
      "Enforces strict Content-Type: application/json, rejects unknown payload fields, and guards against oversized inputs before prompt processing begins.",
  },
  {
    id: "intent",
    step: "02",
    title: "Intent Analyzer",
    module: "backend/src/prompts/intentAnalyzer.js",
    summary:
      "Deterministic keyword-rule analyzer with local clause-level negation detection.",
    details:
      "Detects intents (multi_step, progress, form, selection, agreement, conversation, feedback, content) while excluding features preceded by negations like 'without', 'no', or 'exclude'.",
  },
  {
    id: "resolver",
    step: "03",
    title: "Component Resolver",
    module: "backend/src/prompts/componentResolver.js",
    summary:
      "Expands transitive registry dependencies and validates every component against the approved registry.",
    details:
      "Ensures TextInput and SelectField automatically include Label, and Stepper includes Button, preventing missing-component errors in generated JSX.",
  },
  {
    id: "prompt-eng",
    step: "04",
    title: "Dynamic Prompt Engineering",
    module: "systemPrompt.js & fewShot.js",
    summary:
      "Constructs versioned system prompts (v1.1.0) with component contracts and intent-matched few-shot examples.",
    details:
      "Documents only allowed components, props, enum values, and accessibility rules, and selects up to 2 relevant few-shot examples so unrelated components do not leak into LLM context.",
  },
  {
    id: "provider",
    step: "05",
    title: "LLM Provider & Retry Layer",
    module: "server/index.js & providerRetry.js",
    summary:
      "Supports deterministic mock mode (AURAGEN_MOCK=1) and OpenAI chat completions with bounded retries.",
    details:
      "Implements exponential backoff for transient 429/500/502/503/504/network errors, 30s explicit AbortController timeout, and zero client-side secret exposure.",
  },
  {
    id: "output-contract",
    step: "06",
    title: "Structured Output Validation",
    module: "backend/src/prompts/outputContract.js",
    summary:
      "Validates JSON shape, PascalCase componentName, explanation, code size, and default export consistency.",
    details:
      "Rejects malformed JSON, missing fields, dangerouslySetInnerHTML, dynamic eval/Function/import(), and mismatched default export identifiers.",
  },
  {
    id: "jsx-validator",
    step: "07",
    title: "AST-Based JSX Validation",
    module: "backend/src/prompts/jsxValidator.js",
    summary:
      "Parses JSX with @babel/parser to verify imports, prop contracts, enums, types, and component constraints.",
    details:
      "Checks @auragen/ui named imports, flags unknown/duplicate/missing required props, rejects JSX spreads, validates ProgressBar & Stepper numeric bounds, and blocks prohibited Node modules.",
  },
  {
    id: "repair",
    step: "08",
    title: "Automatic Repair Loop",
    module: "backend/src/prompts/generationWorkflow.js",
    summary:
      "Feeds structured validation diagnostics back into buildRepairMessages for up to 2 repair attempts.",
    details:
      "Treats previous invalid output as untrusted data, excludes few-shot examples during repair, and returns HTTP 422 if all 3 total attempts fail validation.",
  },
  {
    id: "response",
    step: "09",
    title: "Validated UI Response",
    module: "JSON Response Contract",
    summary:
      "Returns validated JSX source code, explanation, and full per-attempt diagnostic history.",
    details:
      "Frontend receives JSX source as text — never executed with eval or new Function — ready for safe inspection or isolated team runtime rendering.",
  },
];

export const COMPLETED_MILESTONES = [
  {
    title: "Centralized Design System & Tokens",
    detail:
      "Defined color, typography, spacing, radius, and focusRing tokens plus 10 validated component contracts across primitives, form/feedback, and wizard/conversation.",
    source: "backend/src/design-system/",
  },
  {
    title: "Negation-Aware Intent Analysis & Dependency Resolution",
    detail:
      "Implemented deterministic keyword rules with clause-level negation filtering and transitive dependency expansion (Label for inputs, Button for Stepper).",
    source: "intentAnalyzer.js & componentResolver.js",
  },
  {
    title: "Dynamic System Prompts & Few-Shot Selection",
    detail:
      "Built versioned prompt serializer (v1.1.0) and intent-filtered few-shot selection so only approved components enter context.",
    source: "systemPrompt.js & fewShot.js",
  },
  {
    title: "Babel AST JSX Validation & Output Contract",
    detail:
      "Implemented @babel/parser AST checks for component contracts, numeric/enum constraints, default export matching, and forbidden patterns.",
    source: "jsxValidator.js & outputContract.js",
  },
  {
    title: "Automatic Repair Workflow & Provider Resilience",
    detail:
      "Connected validation diagnostics to bounded automatic repair (max 2 repairs) with exponential backoff retry and explicit timeout handling.",
    source: "generationWorkflow.js & providerRetry.js",
  },
  {
    title: "HTTP API, Prompt Intelligence & Regression Suite",
    detail:
      "Delivered hardened Node HTTP server, mock/OpenAI adapters, heuristic prompt scoring (promptIntelligence.js), and automated test suites.",
    source: "server/index.js & backend/test/",
  },
];

export const PENDING_ROADMAP = [
  {
    title: "Final Team Frontend Integration",
    detail:
      "Reconcile shared @auragen/ui runtime component contracts (such as TextInput label prop alignment flagged by jsxValidator.js) with frontend teammates.",
    priority: "High",
  },
  {
    title: "Live LLM Evaluation",
    detail:
      "Evaluate real OpenAI provider output quality, latency, and repair frequency using authorized credentials (mock mode does not validate live LLM quality).",
    priority: "High",
  },
  {
    title: "Accessibility Improvements",
    detail:
      "Conduct end-to-end screen-reader and WCAG contrast audits across final rendered team components and generated layouts.",
    priority: "Medium",
  },
  {
    title: "Context-Aware Refinement",
    detail:
      "Support iterative multi-turn UI refinement where follow-up prompts modify previously generated component trees cleanly.",
    priority: "Medium",
  },
  {
    title: "Generation Caching",
    detail:
      "Add deterministic caching or memoization for repeated prompts and intent analyses to reduce latency and token usage.",
    priority: "Low",
  },
  {
    title: "Production Deployment Verification",
    detail:
      "Verify production CORS configuration, isolated sandbox rendering pipeline, logging, rate limiting, and deployment health checks.",
    priority: "Medium",
  },
];
