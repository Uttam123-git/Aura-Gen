"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Sparkles, Wand2 } from "lucide-react";

const EXAMPLES = [
  "Create a three-step registration form with a progress indicator and checkbox.",
  "Create a chat conversation interface with messages.",
  "Create a dashboard with a summary card and completion progress.",
  "Create a registration form, without checkbox.",
];

export default function PlaygroundPage() {
  const [request, setRequest] = useState(EXAMPLES[0]);
  const [tab, setTab] = useState("code");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [generation, setGeneration] = useState(null);
  const [durationMs, setDurationMs] = useState(null);
  const [copied, setCopied] = useState(false);

  async function handleAnalyze() {
    setError(null);
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ request }),
      });
      const data = await res.json();
      setDurationMs(Math.round(performance.now() - t0));
      if (!res.ok) throw new Error(data.message || data.error || "Analysis failed");
      setAnalysis(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    setError(null);
    setLoading(true);
    const t0 = performance.now();
    try {
      const [aRes, gRes] = await Promise.all([
        fetch("/api/analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ request }),
        }),
        fetch("/api/generate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ request }),
        }),
      ]);
      const aData = await aRes.json();
      const gData = await gRes.json();
      setDurationMs(Math.round(performance.now() - t0));
      if (aRes.ok) setAnalysis(aData);
      if (!gRes.ok) {
        setGeneration(gData);
        throw new Error(gData.message || gData.error || "Generation failed");
      }
      setGeneration(gData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function copyCode() {
    if (!generation?.output?.code) return;
    await navigator.clipboard.writeText(generation.output.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">AI Playground</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Test intent analysis, component resolution, and Babel AST-validated JSX generation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="ag-card p-5 space-y-4 lg:col-span-5">
          <div className="space-y-1.5">
            <label htmlFor="pg-preset" className="block text-xs font-medium">
              Example Prompts
            </label>
            <select
              id="pg-preset"
              value={EXAMPLES.includes(request) ? request : ""}
              onChange={(e) => e.target.value && setRequest(e.target.value)}
              className="ag-input w-full px-3 py-2 text-xs"
            >
              <option value="">Custom prompt...</option>
              {EXAMPLES.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pg-input" className="block text-xs font-medium">
              UI Request
            </label>
            <textarea
              id="pg-input"
              rows={5}
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              className="ag-input w-full p-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium"
              style={{ borderColor: "var(--border)", background: "var(--surface-elevated)" }}
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Analyze Intent
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
              style={{ background: "var(--accent)" }}
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
              Generate UI
            </button>
          </div>

          {error ? (
            <p className="rounded-lg border p-3 text-xs" style={{ borderColor: "var(--error)", color: "var(--error)", background: "var(--error-soft)" }}>
              {error}
            </p>
          ) : null}

          {analysis ? (
            <div className="space-y-2 border-t pt-3 text-xs" style={{ borderColor: "var(--border)" }}>
              <p className="font-semibold">Detected Intents: {analysis.intents.join(", ") || "none"}</p>
              <p style={{ color: "var(--text-secondary)" }}>
                Recommended Components: {analysis.components.join(", ") || "all"}
              </p>
            </div>
          ) : null}
        </section>

        <section className="ag-card p-5 space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "code", label: "Generated Code" },
                { id: "preview", label: "Preview" },
                { id: "validation", label: "Validation" },
                { id: "raw", label: "Raw Response" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className="rounded-md px-3 py-1.5 text-xs font-medium"
                  style={{
                    background: tab === t.id ? "var(--accent-soft)" : "transparent",
                    color: tab === t.id ? "var(--accent)" : "var(--text-secondary)",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {generation ? (
              <div className="flex items-center gap-2 text-xs">
                <span style={{ color: generation.valid ? "var(--success)" : "var(--error)" }}>
                  {generation.valid ? "Valid" : "Invalid"}
                </span>
                <span>· {generation.attempts?.length || 0} attempts</span>
                {durationMs != null ? <span>· {durationMs} ms</span> : null}
              </div>
            ) : null}
          </div>

          {tab === "code" ? (
            generation?.output?.code ? (
              <div className="space-y-2">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={copyCode}
                    className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? "Copied" : "Copy Code"}
                  </button>
                </div>
                <pre className="ag-code overflow-auto rounded-lg p-4 text-xs">
                  {generation.output.code}
                </pre>
              </div>
            ) : (
              <p className="py-8 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                Run Generate UI to view validated React JSX.
              </p>
            )
          ) : null}

          {tab === "preview" ? (
            <div className="ag-card-elevated p-4 text-xs space-y-2">
              <p className="font-semibold">Safe Static Component Summary</p>
              <p style={{ color: "var(--text-secondary)" }}>
                {generation?.output?.explanation || "Generated JSX is never executed via eval(). Recommended components: " + (analysis?.components?.join(", ") || "none")}
              </p>
            </div>
          ) : null}

          {tab === "validation" ? (
            <pre className="ag-code overflow-auto rounded-lg p-4 text-xs">
              {JSON.stringify(generation?.attempts || [], null, 2)}
            </pre>
          ) : null}

          {tab === "raw" ? (
            <pre className="ag-code overflow-auto rounded-lg p-4 text-xs">
              {JSON.stringify({ analysis, generation }, null, 2)}
            </pre>
          ) : null}
        </section>
      </div>
    </main>
  );
}
