"use client";

import {
  Wifi,
  WifiOff,
  RefreshCw,
  ShieldCheck
} from "lucide-react";

export function ConnectionStatus({
  enabled,
  monitoring,
  connection,
  onRetry,
  onManual
}) {
  if (!enabled) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
        <ShieldCheck size={20} aria-hidden="true" />
        Behavioral monitoring is disabled.
      </div>
    );
  }

  if (!monitoring) {
    return (
      <div role="status" className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">
        Behavioral monitoring is paused.
      </div>
    );
  }

  if (connection === "connected") {
    return (
      <div role="status" className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
        <Wifi size={20} aria-hidden="true" />
        Adaptive intelligence connected.
      </div>
    );
  }

  if (
    connection === "connecting" ||
    connection === "reconnecting"
  ) {
    return (
      <div role="status" className="flex items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-sm text-indigo-300">
        <RefreshCw
          size={20}
          aria-hidden="true"
          className="animate-spin"
        />
        Connecting to adaptive intelligence...
      </div>
    );
  }

  return (
    <section
      aria-label="Connection recovery"
      className="space-y-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4"
    >
      <div className="flex items-center gap-3 text-amber-300">
        <WifiOff size={20} aria-hidden="true" />

        <h3 className="font-semibold">
          Adaptive service unavailable
        </h3>
      </div>

      <p role="status" className="text-sm text-slate-300">
        Your answers are safe in this page.
        Continue normally or reconnect to the adaptive service.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"
        >
          Retry connection
        </button>

        <button
          type="button"
          onClick={onManual}
          className="rounded-lg border border-slate-600 px-4 py-3 text-sm"
        >
          Open guided mode
        </button>
      </div>
    </section>
  );
}
