"use client";

import { useState } from "react";
import { useTelemetry } from "../../hooks/useTelemetry";

export default function TelemetryPage() {
  const [enabled, setEnabled] = useState(false);

  const {
    workspaceRef,
    metrics,
    connection,
    serverResult,
    sessionId,
    reportFailedClick,
    reportSuccessfulClick,
    resetTelemetry
  } = useTelemetry({ enabled });

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-8">
      <a href="/" className="text-sm text-indigo-400">
        Back to AuraGen
      </a>

      <h1 className="text-3xl font-bold">
        Live Telemetry Laboratory
      </h1>

      <p className="text-slate-400">
        Test behavioral friction using synthetic form data.
        Monitoring is optional and does not transmit field values.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setEnabled(value => !value)}
          className="rounded-lg bg-indigo-600 px-5 py-3"
        >
          {enabled ? "Stop monitoring" : "Enable monitoring"}
        </button>

        <button
          onClick={resetTelemetry}
          className="rounded-lg border border-slate-700 px-5 py-3"
        >
          Reset metrics
        </button>
      </div>

      <section className="rounded-xl border border-slate-800 p-5">
        <p>Connection: {connection}</p>

        <p className="mt-2 break-all text-xs text-slate-400">
          Session: {sessionId || "Not connected"}
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Object.entries(metrics).map(([key, value]) => (
          <article
            key={key}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <p className="text-xs text-slate-400">{key}</p>

            <p className="mt-3 text-3xl font-bold">
              {Math.round(value)}
            </p>
          </article>
        ))}
      </section>

      <section
        ref={workspaceRef}
        className="space-y-5 rounded-xl border border-slate-800 bg-slate-900 p-6"
      >
        <h2 className="text-xl font-semibold">
          Interaction testing workspace
        </h2>

        <form
          className="space-y-4"
          onSubmit={event => {
            event.preventDefault();
            reportSuccessfulClick();
          }}
        >
          <label className="block">
            <span className="text-sm">Sample annual income</span>

            <input
              type="number"
              min="1"
              required
              placeholder="Use fictional values"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            />
          </label>

          <label className="block">
            <span className="text-sm">Sample loan purpose</span>

            <select
              required
              defaultValue=""
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            >
              <option value="">Choose purpose</option>
              <option value="education">Education</option>
              <option value="business">Business</option>
              <option value="personal">Personal</option>
            </select>
          </label>

          <button
            type="submit"
            className="rounded-lg bg-emerald-700 px-5 py-3"
          >
            Validate sample form
          </button>
        </form>

        <button
          type="button"
          onClick={reportFailedClick}
          className="rounded-lg bg-red-900 px-5 py-3"
        >
          Simulate failed interaction
        </button>
      </section>

      <section className="rounded-xl border border-slate-800 p-5">
        <h2 className="mb-4 font-semibold">
          Latest backend response
        </h2>

        <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all text-xs text-emerald-400">
          {JSON.stringify(serverResult, null, 2) ||
            "Waiting for telemetry"}
        </pre>
      </section>
    </main>
  );
}
