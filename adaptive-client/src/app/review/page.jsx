"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STEPS = [
  { title: "1. Problem & Architecture", href: "/architecture", desc: "Explain why static forms fail and how AuraGen adapts." },
  { title: "2. Financial Application & Monitoring", href: "/financial", desc: "Enter fictional values, enable monitoring, and test WebSocket telemetry." },
  { title: "3. AI Playground & Prompt Intelligence", href: "/playground", desc: "Demonstrate intent analysis, negation awareness, and JSX generation." },
  { title: "4. AST Validation & Controlled Repair", href: "/validation", desc: "Trigger invalid JSX detection and automatic 2-attempt repair." },
  { title: "5. Component Library", href: "/components", desc: "Inspect all 10 @auragen/ui contracts." },
];

export default function ReviewModePage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">Guided Review Mode</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Quick-access walkthrough for the final project demonstration.
        </p>
      </div>

      <div className="space-y-3">
        {STEPS.map((s) => (
          <Link
            key={s.title}
            href={s.href}
            className="ag-card flex items-center justify-between p-4 transition hover:opacity-90"
          >
            <div>
              <h2 className="text-sm font-semibold">{s.title}</h2>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {s.desc}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
          </Link>
        ))}
      </div>
    </main>
  );
}
