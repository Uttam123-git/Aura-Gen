"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  Cpu,
  Layers,
  Presentation,
  ShieldCheck,
  Wand2,
} from "lucide-react";

const CORE_MODULES = [
  {
    title: "1. Friction Engine",
    description:
      "Tracks pointer velocity, erratic movement, rage clicks, hesitation, and validation errors to compute a 0–100 Cognitive Load Score.",
    icon: Activity,
  },
  {
    title: "2. Code-Gen Agent",
    description:
      "Constructs context-aware prompts from approved @auragen/ui contracts using LangChain/OpenAI or deterministic Mock Mode.",
    icon: BrainCircuit,
  },
  {
    title: "3. AST Injector",
    description:
      "Validates generated JSX via @babel/parser, blocks unsafe patterns, and compiles approved nodes into a safe declarative tree.",
    icon: ShieldCheck,
  },
  {
    title: "4. Dynamic Renderer",
    description:
      "Renders validated component trees with React Suspense and transitions into a state-preserving conversational wizard.",
    icon: Layers,
  },
];

export default function OverviewPage() {
  const [status, setStatus] = useState({
    online: null,
    mode: "mock",
    componentCount: 10,
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [hRes, mRes] = await Promise.all([
          fetch("/api/health"),
          fetch("/api/meta"),
        ]);
        if (!active) return;
        const h = hRes.ok ? await hRes.json() : null;
        const m = mRes.ok ? await mRes.json() : null;
        setStatus({
          online: h?.status === "ok",
          mode: m?.mode || "mock",
          componentCount: m?.componentCount ?? 10,
        });
      } catch {
        if (active) setStatus((s) => ({ ...s, online: false }));
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl space-y-6">
      <section className="ag-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">AuraGen AI</h1>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              Self-healing generative UI that detects interaction friction and
              transforms complex forms into a state-preserving guided wizard.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span
              className="rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--border)",
                color:
                  status.online === true
                    ? "var(--success)"
                    : status.online === false
                      ? "var(--error)"
                      : "var(--text-secondary)",
              }}
            >
              {status.online === true
                ? "Backend Connected"
                : status.online === false
                  ? "Backend Offline"
                  : "Checking Backend..."}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--border)",
                color:
                  status.mode === "live" ? "var(--accent)" : "var(--warning)",
              }}
            >
              <Cpu className="h-3.5 w-3.5" />
              {status.mode === "live" ? "Live AI" : "Mock Mode"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/financial"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition"
            style={{ background: "var(--accent)" }}
          >
            Start Financial Application
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/playground"
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface-elevated)",
              color: "var(--text-primary)",
            }}
          >
            <Wand2 className="h-4 w-4" />
            Open AI Playground
          </Link>
          <Link
            href="/review"
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition"
            style={{
              borderColor: "var(--border)",
              color: "var(--text-secondary)",
            }}
          >
            <Presentation className="h-4 w-4" />
            Review Mode
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CORE_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <article key={mod.title} className="ag-card p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" style={{ color: "var(--accent)" }} />
                <h2 className="text-sm font-semibold">{mod.title}</h2>
              </div>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {mod.description}
              </p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
