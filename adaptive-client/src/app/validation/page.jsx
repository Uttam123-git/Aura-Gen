"use client";

import { useState } from "react";
import { Loader2, Play, ShieldCheck } from "lucide-react";

export default function ValidationPage() {
  const [prompt, setPrompt] = useState(
    "Create a dashboard with a summary card and completion progress."
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function runRepairDemo() {
    setLoading(true);
    try {
      const res = await fetch("/api/repair-demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ request: prompt }),
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">AST Validation & Repair</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Babel AST security validation and controlled automatic repair demonstration (POST /api/repair-demo).
        </p>
      </div>

      <section className="ag-card p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs" style={{ color: "var(--warning)" }}>
          <ShieldCheck className="h-4 w-4" />
          <span>
            Static AST validation rejects eval, Function, dangerouslySetInnerHTML, and unapproved imports. It is not a complete security sandbox.
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Repair demo prompt"
            className="ag-input flex-1 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={runRepairDemo}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "var(--accent)" }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Run Controlled Repair Demo
          </button>
        </div>
      </section>

      {result ? (
        <section className="space-y-4">
          {result.attempts.map((a, idx) => (
            <div key={idx} className="ag-card p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Attempt {idx + 1}</span>
                <span style={{ color: a.valid ? "var(--success)" : "var(--error)" }}>
                  {a.valid ? "VALID" : "INVALID"}
                </span>
              </div>
              {a.diagnostics?.length ? (
                <pre className="ag-code overflow-auto rounded p-3 text-xs">
                  {JSON.stringify(a.diagnostics, null, 2)}
                </pre>
              ) : null}
            </div>
          ))}
          {result.output?.code ? (
            <pre className="ag-code overflow-auto rounded-lg p-4 text-xs">
              {result.output.code}
            </pre>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}
