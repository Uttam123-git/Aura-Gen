"use client";

import {
  Sparkles,
  LoaderCircle,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

export function AdaptationPanel({
  adaptation,
  onAccept,
  onReject,
  onRestore,
  onRearm
}) {
  const { phase, candidate, accepted, error } = adaptation;

  if (phase === "idle") return null;

  return (
    <section
      aria-label="Adaptive interface controls"
      className="mb-6 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-5"
    >
      {phase === "generating" && (
        <div role="status" className="flex items-center gap-3">
          <LoaderCircle className="animate-spin text-indigo-400" />

          <div>
            <h3 className="font-semibold">
              Preparing a simpler interface
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              AuraGen is generating an alternative workflow.
            </p>
          </div>
        </div>
      )}

      {phase === "ready" && candidate && (
        <>
          <div className="flex items-center gap-3">
            <Sparkles className="text-indigo-400" />

            <h3 className="font-semibold">
              A simpler interface is available
            </h3>
          </div>

          <p className="mt-3 text-sm text-slate-300">
            Behavioral friction was detected.
            An alternative interface has been generated.
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Generated component: {candidate.componentName}
          </p>

          {candidate.explanation && (
            <p className="mt-3 text-sm text-slate-300">
              {candidate.explanation}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onAccept}
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold"
            >
              Accept interface proposal
            </button>

            <button
              type="button"
              onClick={onReject}
              className="rounded-lg border border-slate-600 px-5 py-3 text-sm"
            >
              Keep current interface
            </button>
          </div>
        </>
      )}

      {phase === "active" && (
        <>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-emerald-400" />

            <h3 className="font-semibold">
              Interface proposal accepted
            </h3>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {accepted?.componentName} is retained for the secure
            renderer. The current form remains available until
            rendering support is integrated.
          </p>

          <button
            type="button"
            onClick={onRestore}
            className="mt-4 rounded-lg border border-slate-600 px-5 py-2 text-sm"
          >
            Undo acceptance
          </button>
        </>
      )}

      {phase === "failed" && (
        <>
          <div role="alert" className="flex items-center gap-3">
            <AlertCircle className="text-orange-400" />

            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={onRearm}
            className="mt-4 rounded-lg border border-slate-600 px-5 py-2 text-sm"
          >
            Allow another attempt
          </button>
        </>
      )}

      {phase === "dismissed" && (
        <>
          <p className="text-sm text-slate-300">
            Current interface retained.
          </p>

          <button
            type="button"
            onClick={onRearm}
            className="mt-3 text-sm text-indigo-400 underline"
          >
            Allow future adaptation suggestions
          </button>
        </>
      )}
    </section>
  );
}
