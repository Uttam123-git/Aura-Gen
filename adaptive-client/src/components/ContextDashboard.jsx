"use client";

import { MapPin } from "lucide-react";

const LABELS = {
  personal: "Personal information",
  employment: "Employment details",
  financial: "Financial information",
  loan: "Loan requirements",
  preferences: "Application preferences"
};

export function ContextDashboard({ context }) {
  const scores = Array.isArray(context?.sectionScores)
    ? context.sectionScores
    : [];

  return (
    <article className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center gap-2">
        <MapPin size={18} className="text-indigo-400" />

        <h3 className="font-semibold">
          Friction by section
        </h3>
      </div>

      {Object.entries(LABELS).map(([id, label]) => {
        const score = scores.find(
          entry => entry.section === id
        )?.score ?? 0;

        const safeScore = Number.isFinite(score)
          ? Math.max(0, Math.min(100, score))
          : 0;

        return (
          <div key={id} className="space-y-2">
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-slate-300">
                {label}
              </span>

              <span>{safeScore}/100</span>
            </div>

            <progress
              aria-label={`${label} friction`}
              value={safeScore}
              max={100}
              className={
                "h-2 w-full " +
                (safeScore >= 65
                  ? "accent-red-500"
                  : safeScore >= 35
                    ? "accent-amber-500"
                    : "accent-indigo-500")
              }
            />
          </div>
        );
      })}

      <div className="rounded-lg bg-slate-950 p-3 text-xs text-slate-400">
        {context?.dominantSection &&
          Object.hasOwn(LABELS, context.dominantSection)
          ? `Priority area: ${LABELS[context.dominantSection]}`
          : "No section has sufficient friction evidence."}
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        Section scores are behavioral estimates.
        No financial answers are collected.
      </p>
    </article>
  );
}
