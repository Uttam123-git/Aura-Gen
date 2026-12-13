"use client";

import Link from "next/link";
import { Activity } from "lucide-react";

export default function FrictionMonitorPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Friction Monitor</h1>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Real-time behavioral telemetry and Cognitive Load Score diagnostics.
          </p>
        </div>
        <Link
          href="/financial"
          className="rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
          style={{ background: "var(--accent)" }}
        >
          Open Financial Form
        </Link>
      </div>

      <section className="ag-card p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4" style={{ color: "var(--accent)" }} />
          <h2 className="text-sm font-semibold">Live Session Telemetry</h2>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Behavioral telemetry (mouse velocity, erratic movement, rage clicks,
          hesitation, and validation errors) is collected when monitoring is
          enabled inside the Financial Application. No synthetic or fabricated
          measurements are shown when no active session is running.
        </p>
        <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4 text-xs">
          <div className="ag-card-elevated p-3">
            <p style={{ color: "var(--text-secondary)" }}>Cognitive Load Score</p>
            <p className="mt-1 font-semibold">Live in /financial</p>
          </div>
          <div className="ag-card-elevated p-3">
            <p style={{ color: "var(--text-secondary)" }}>WebSocket Endpoint</p>
            <p className="mt-1 font-mono">ws://127.0.0.1:8000/ws/telemetry</p>
          </div>
          <div className="ag-card-elevated p-3">
            <p style={{ color: "var(--text-secondary)" }}>Score Levels</p>
            <p className="mt-1 font-semibold">Low · Moderate · High · Critical</p>
          </div>
          <div className="ag-card-elevated p-3">
            <p style={{ color: "var(--text-secondary)" }}>Privacy</p>
            <p className="mt-1 font-semibold">No PII or field values</p>
          </div>
        </div>
      </section>
    </main>
  );
}
