"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

export default function PromptIntelligencePage() {
  const [request, setRequest] = useState(
    "Create a responsive registration form for students with email, password, validation and submit button."
  );
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  async function evaluate(text = request) {
    setLoading(true);
    try {
      const res = await fetch("/api/prompt-intelligence", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ request: text }),
      });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    evaluate(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">Prompt Intelligence</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Heuristic prompt quality scoring powered by backend promptIntelligence.js.
        </p>
      </div>

      <section className="ag-card p-5 space-y-3">
        <label htmlFor="pi-input" className="block text-xs font-medium">
          Prompt to Evaluate
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <textarea
            id="pi-input"
            rows={2}
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            className="ag-input flex-1 p-3 text-sm"
          />
          <button
            type="button"
            onClick={() => evaluate(request)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "var(--accent)" }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Evaluate
          </button>
        </div>
      </section>

      {data ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <section className="ag-card p-5 space-y-2">
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Quality Score</p>
            <p className="text-3xl font-bold">
              {data.score} / {data.maxScore}
            </p>
            <p className="text-xs capitalize" style={{ color: "var(--accent)" }}>
              Level: {data.level}
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {data.message}
            </p>
          </section>

          <section className="ag-card p-5 space-y-2 md:col-span-2">
            <p className="text-xs font-semibold">Requirement Breakdown</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(data.breakdown || {}).map(([k, v]) => (
                <div key={k} className="ag-card-elevated p-2.5 text-xs">
                  <p className="font-semibold capitalize">{k}</p>
                  <p style={{ color: v.matched ? "var(--success)" : "var(--text-secondary)" }}>
                    {v.score} / {v.maxScore}
                  </p>
                </div>
              ))}
            </div>
            <p className="pt-2 text-xs">
              <strong>Intents:</strong> {data.intents?.join(", ") || "none"} ·{" "}
              <strong>Components:</strong> {data.recommendedComponents?.join(", ") || "all"}
            </p>
          </section>
        </div>
      ) : null}
    </main>
  );
}
