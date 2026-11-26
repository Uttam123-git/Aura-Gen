"use client";

import { useEffect, useState } from "react";
import { Activity, BrainCircuit } from "lucide-react";

import {
  createFrictionView,
  appendScore,
  summarizeHistory
} from "../friction/frictionView.mjs";

const COLORS = {
  low: "#34d399",
  moderate: "#facc15",
  high: "#fb923c",
  critical: "#f87171",
  unknown: "#64748b"
};

const METRIC_LABELS = {
  rageClicks: "Rage clicks",
  hesitationMs: "Hesitation",
  erraticMovements: "Erratic movements",
  inputErrors: "Interaction errors"
};

export function FrictionDashboard({
  metrics,
  connection,
  serverResult
}) {
  const [history, setHistory] = useState([]);

  const view = createFrictionView(
    serverResult,
    connection
  );

  useEffect(() => {
    if (connection !== "connected") {
      setHistory([]);
      return;
    }

    const current = createFrictionView(
      serverResult,
      connection
    );

    if (!current.available) return;

    const timestamp = Date.now();

    setHistory(previous =>
      appendScore(previous, current.score, timestamp)
    );
  }, [serverResult, connection]);

  const summary = summarizeHistory(history);
  const color = COLORS[view.level];

  const circumference = 2 * Math.PI * 48;

  const points = history.map((item, index) => {
    const x = history.length === 1
      ? 120
      : index / (history.length - 1) * 240;

    const y = 80 - item.score / 100 * 80;

    return `${x},${y}`;
  }).join(" ");

  return (
    <section className="space-y-5">
      <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2">
          <BrainCircuit className="text-indigo-400" />

          <h3 className="font-semibold">
            Cognitive load
          </h3>
        </div>

        <div className="relative mx-auto my-5 h-36 w-36">
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#1e293b"
              strokeWidth="10"
            />

            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke={color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={
                circumference *
                (1 - (view.score ?? 0) / 100)
              }
              transform="rotate(-90 60 60)"
              className="transition-all duration-500"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-4xl font-bold"
              style={{ color }}
            >
              {view.score ?? "--"}
            </span>

            <span className="text-xs text-slate-500">
              / 100
            </span>
          </div>
        </div>

        <p
          className="text-center font-semibold"
          style={{ color }}
        >
          {view.label}
        </p>

        <p className="mt-2 text-center text-xs leading-relaxed text-slate-400">
          {view.description}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
          <span className="text-emerald-400">0-34 Low</span>
          <span className="text-yellow-400">35-64 Moderate</span>
          <span className="text-orange-400">65-84 High</span>
          <span className="text-red-400">85-100 Critical</span>
        </div>

        <p className="mt-4 border-t border-slate-800 pt-4 text-xs text-slate-500">
          Heuristic interaction score, not a medical or emotional assessment.
        </p>
      </article>

      <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="text-indigo-400" />

          <h3 className="font-semibold">
            Friction history
          </h3>
        </div>

        <svg
          viewBox="0 0 240 80"
          className="h-24 w-full overflow-visible"
          role="img"
          aria-label="Recent backend friction score history"
        >
          {[0, 20, 40, 60, 80].map(y => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="240"
              y2={y}
              stroke="#334155"
              strokeWidth="0.5"
            />
          ))}

          <line
            x1="0"
            y1="28"
            x2="240"
            y2="28"
            stroke="#fb923c"
            strokeDasharray="4 4"
          />

          {history.length > 1 && (
            <polyline
              points={points}
              fill="none"
              stroke="#818cf8"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}

          {history.length === 1 && (
            <circle
              cx="120"
              cy={80 - history[0].score * 0.8}
              r="3"
              fill="#818cf8"
            />
          )}
        </svg>

        <p className="mt-2 text-xs text-slate-500">
          Last 30 responses. Dashed line: adaptation threshold 65.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-950 p-3">
            <p className="text-xs text-slate-400">Average</p>
            <p className="mt-1 text-xl font-bold">
              {summary.average ?? "--"}
            </p>
          </div>

          <div className="rounded-lg bg-slate-950 p-3">
            <p className="text-xs text-slate-400">Peak</p>
            <p className="mt-1 text-xl font-bold">
              {summary.peak ?? "--"}
            </p>
          </div>
        </div>
      </article>

      <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="mb-4 font-semibold">
          Behavioral signals
        </h3>

        <p className="mb-3 text-xs text-slate-400">
          Connection: {connection}
        </p>

        {Object.entries(METRIC_LABELS).map(([key, label]) => (
          <div
            key={key}
            className="flex justify-between gap-2 border-b border-slate-800 py-3 text-sm"
          >
            <span className="text-slate-400">{label}</span>

            <span className="font-semibold">
              {key === "hesitationMs"
                ? `${((metrics[key] ?? 0) / 1000).toFixed(1)}s`
                : Math.round(metrics[key] ?? 0)}
            </span>
          </div>
        ))}

        <div className="mt-4 rounded-lg bg-slate-950 p-3">
          <p className="text-xs text-slate-400">
            Adaptation engine
          </p>

          <p className="mt-2 text-sm" role="status">
            {view.status}
          </p>

          {view.cooldownSeconds > 0 && (
            <p className="mt-2 text-xs text-slate-400">
              Cooldown: {view.cooldownSeconds}s
            </p>
          )}
        </div>
      </article>
    </section>
  );
}
