"use client";

import { useState } from "react";
import { Loader2, Play } from "lucide-react";

const ENDPOINTS = [
  { method: "GET", path: "/api/health", body: "" },
  { method: "GET", path: "/api/meta", body: "" },
  { method: "GET", path: "/api/design-system", body: "" },
  { method: "POST", path: "/api/analyze", body: '{"request":"Create a registration form, without checkbox."}' },
  { method: "POST", path: "/api/generate", body: '{"request":"Create a dashboard with a summary card."}' },
  { method: "POST", path: "/api/prompt-intelligence", body: '{"request":"Create a responsive registration form for students with email, password, validation and submit button."}' },
  { method: "POST", path: "/api/repair-demo", body: '{"request":"Create a dashboard with completion progress."}' },
];

export default function ApiConsolePage() {
  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/api/health");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [resInfo, setResInfo] = useState(null);

  async function execute(e) {
    e.preventDefault();
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch(path, {
        method,
        headers: method !== "GET" ? { "content-type": "application/json" } : undefined,
        body: method !== "GET" ? body : undefined,
      });
      const text = await res.text();
      setResInfo({
        status: res.status,
        durationMs: Math.round(performance.now() - t0),
        body: text,
      });
    } catch (err) {
      setResInfo({
        status: 0,
        durationMs: Math.round(performance.now() - t0),
        body: err.message,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">API Console</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Execute live HTTP requests against the AuraGen backend.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ENDPOINTS.map((ep) => (
          <button
            key={ep.path}
            type="button"
            onClick={() => {
              setMethod(ep.method);
              setPath(ep.path);
              setBody(ep.body);
            }}
            className="rounded-md border px-2.5 py-1 font-mono text-xs"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            {ep.method} {ep.path}
          </button>
        ))}
      </div>

      <form onSubmit={execute} className="ag-card p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            aria-label="HTTP method"
            className="ag-input px-3 py-2 font-mono text-xs"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
          </select>
          <input
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            aria-label="Endpoint path"
            className="ag-input flex-1 px-3 py-2 font-mono text-xs"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "var(--accent)" }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Execute
          </button>
        </div>

        {method !== "GET" ? (
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            aria-label="Request JSON body"
            className="ag-input w-full p-3 font-mono text-xs"
          />
        ) : null}
      </form>

      {resInfo ? (
        <section className="ag-card p-5 space-y-3">
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span>Status: HTTP {resInfo.status}</span>
            <span>Duration: {resInfo.durationMs} ms</span>
          </div>
          <pre className="ag-code overflow-auto rounded-lg p-4 text-xs">
            {resInfo.body}
          </pre>
        </section>
      ) : null}
    </main>
  );
}
