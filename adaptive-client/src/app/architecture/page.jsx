"use client";

import { ArrowRight } from "lucide-react";

const STAGES = [
  { title: "User Interaction", detail: "Pointer, click, focus, and validation events on /financial" },
  { title: "Friction Engine", detail: "cursorTracker, rageClick, hesitationTracker, errorTracker" },
  { title: "WebSocket", detail: "Sanitized telemetry over ws://127.0.0.1:8000/ws/telemetry" },
  { title: "Cognitive Load Analysis", detail: "0–100 score + temporal sustained-friction policy" },
  { title: "LangChain Agent", detail: "Context-aware prompt + OpenAI GPT-4o or Mock Mode" },
  { title: "Babel AST Validation", detail: "jsxValidator + outputContract + bounded repair loop" },
  { title: "Safe Compilation", detail: "componentCompiler produces declarative component tree" },
  { title: "Dynamic Renderer", detail: "React Suspense + ErrorBoundary + Framer Motion" },
  { title: "Conversational Wizard", detail: "Step-by-step guided UI with full state preservation" },
];

export default function ArchitecturePage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">System Architecture</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          End-to-end Self-Healing Generative UI pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STAGES.map((stage, i) => (
          <article key={stage.title} className="ag-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold" style={{ color: "var(--accent)" }}>
              <span>Stage {i + 1}</span>
              {i < STAGES.length - 1 ? <ArrowRight className="h-3.5 w-3.5" /> : null}
            </div>
            <h2 className="text-sm font-semibold">{stage.title}</h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {stage.detail}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
