"use client";

import Link from "next/link";

export default function AdaptationAnalyticsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">Adaptation Analytics</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Session-level adaptation, latency, and validation measurements.
        </p>
      </div>

      <section className="ag-card p-6 space-y-4">
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          AuraGen records only actual session events (proposals generated,
          accepted, declined, restorations, and measured generation/validation
          durations). No fabricated statistics are displayed.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/financial"
            className="rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
            style={{ background: "var(--accent)" }}
          >
            Run Financial Session
          </Link>
          <Link
            href="/api-console"
            className="rounded-lg border px-3.5 py-2 text-xs font-medium"
            style={{ borderColor: "var(--border)" }}
          >
            Measure API Latency
          </Link>
        </div>
      </section>
    </main>
  );
}
