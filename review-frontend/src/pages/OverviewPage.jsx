import React from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Play,
  Presentation,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { Badge, NoticeBanner, Panel } from "../components/ui/SharedUI";
import {
  ARCHITECTURE_STAGES,
  COMPLETED_MILESTONES,
  PROJECT_INFO,
} from "../data/demoData";

export default function OverviewPage({
  healthState,
  metaState,
  onRefreshStatus,
  onNavigate,
}) {
  const isHealthy = healthState.data?.status === "ok";
  const mode = metaState.data?.mode || "unknown";
  const isMock = mode === "mock";

  return (
    <div className="space-y-6">
      {/* Hero Branding Banner */}
      <Panel className="relative overflow-hidden border-blue-500/20 bg-gradient-to-br from-[#0e172d] via-[#0d1424] to-[#13122b] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">{PROJECT_INFO.subtitle}</Badge>
              <Badge tone="purple">Branch: {PROJECT_INFO.branch}</Badge>
              <Badge tone={isHealthy ? "emerald" : "rose"}>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isHealthy ? "bg-emerald-400" : "bg-rose-400"
                  }`}
                />
                {isHealthy ? "Backend Connected" : "Backend Offline"}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {PROJECT_INFO.name}
            </h1>
            <p className="text-base font-medium text-blue-300">
              {PROJECT_INFO.tagline}
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              Role 1 Design System and Prompt Engineering workbench by{" "}
              <strong className="text-white">{PROJECT_INFO.developer}</strong>.
              Converts natural-language UI requirements into constrained, Babel
              AST-validated React JSX through intent analysis, dependency
              resolution, and bounded automatic repair.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate("playground")}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:from-blue-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <Play className="h-4 w-4" />
              Open Generation Playground
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("review")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-purple-500/50 hover:text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <Presentation className="h-4 w-4 text-purple-400" />
              Enter Review Mode
            </button>
          </div>
        </div>
      </Panel>

      {isMock ? (
        <NoticeBanner tone="info" title="Running in Deterministic Mock Mode (AURAGEN_MOCK=1)">
          The backend mock adapter returns deterministic preview JSX without
          calling OpenAI or incurring external API costs. Live LLM generation
          uses <code className="text-blue-200">OPENAI_API_KEY</code> on the
          backend only.
        </NoticeBanner>
      ) : null}

      {healthState.error ? (
        <NoticeBanner tone="error" title="Backend Connection Issue">
          {healthState.error}
        </NoticeBanner>
      ) : null}

      {/* Live System Status Cards (strictly from backend APIs) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Health API Status
            </span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-xl font-semibold text-white">
              {healthState.loading
                ? "Checking..."
                : isHealthy
                  ? `${healthState.data.status.toUpperCase()} (${healthState.data.service})`
                  : "Unreachable"}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>
              {healthState.durationMs != null
                ? `Measured latency: ${healthState.durationMs} ms`
                : "GET /api/health"}
            </span>
            <button
              type="button"
              onClick={onRefreshStatus}
              className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
            >
              <RefreshCw className="h-3 w-3" />
              Refresh
            </button>
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Generation Mode
            </span>
            <Cpu className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xl font-semibold uppercase text-white">
              {metaState.data?.mode || "—"}
            </span>
            {metaState.data?.model ? (
              <Badge tone={isMock ? "amber" : "purple"}>
                {metaState.data.model}
              </Badge>
            ) : null}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Prompt v{metaState.data?.promptVersion || "—"} · Schema v
            {metaState.data?.outputSchemaVersion || "—"}
          </p>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Registered Components
            </span>
            <Layers className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-white">
              {metaState.data?.componentCount ?? "—"}
            </span>
            <span className="text-xs text-slate-400">
              from @auragen/ui registry
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("components")}
            className="mt-2 text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            Inspect component contracts →
          </button>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Repair Configuration
            </span>
            <ShieldCheck className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-white">
              {metaState.data?.maxRepairs ?? "—"}
            </span>
            <span className="text-xs text-slate-400">
              max repairs ({metaState.data?.maxAttempts ?? "—"} total attempts)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("inspector")}
            className="mt-2 text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            Open Validation Inspector →
          </button>
        </Panel>
      </div>

      {/* API Endpoints & Architecture Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel className="p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Available Backend API Endpoints
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("console")}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              <Terminal className="h-3.5 w-3.5" />
              Test in API Console
            </button>
          </div>
          <div className="mt-4 space-y-2">
            {(metaState.data?.endpoints || [
              { method: "GET", path: "/api/health" },
              { method: "POST", path: "/api/analyze" },
              { method: "POST", path: "/api/generate" },
            ]).map((ep) => (
              <div
                key={ep.path}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/60 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      ep.method === "GET"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-blue-500/15 text-blue-300"
                    }`}
                  >
                    {ep.method}
                  </span>
                  <code className="font-mono text-xs text-slate-200">
                    {ep.path}
                  </code>
                </div>
                <span className="text-xs text-slate-400">
                  {ep.path === "/api/health" && "Service liveness"}
                  {ep.path === "/api/meta" && "Mode & configuration"}
                  {ep.path === "/api/design-system" && "Registry manifest"}
                  {ep.path === "/api/analyze" && "Intent & component match"}
                  {ep.path === "/api/generate" && "Validated JSX generation"}
                  {ep.path === "/api/prompt-intelligence" && "Heuristic prompt score"}
                  {ep.path === "/api/repair-demo" && "Controlled repair loop"}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Pipeline Architecture Overview
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("architecture")}
              className="text-xs font-medium text-purple-400 hover:text-purple-300"
            >
              Interactive diagram →
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ARCHITECTURE_STAGES.map((stage) => (
              <div
                key={stage.id}
                className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-3"
              >
                <span className="font-mono text-[11px] font-semibold text-blue-400">
                  {stage.step}
                </span>
                <p className="mt-0.5 text-xs font-semibold text-slate-100">
                  {stage.title}
                </p>
                <p className="mt-1 font-mono text-[10px] text-slate-500 truncate">
                  {stage.module}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Verified Development Milestones */}
      <Panel className="p-5">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-sm font-semibold text-slate-100">
            Verified Role 1 Development Milestones
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Derived directly from verified modules on the <code className="text-slate-300">Uttej</code> branch.
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {COMPLETED_MILESTONES.map((item) => (
            <div
              key={item.title}
              className="rounded-lg border border-slate-800 bg-slate-900/40 p-4"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <h3 className="text-xs font-semibold text-slate-100">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.detail}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-blue-400">
                    {item.source}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
