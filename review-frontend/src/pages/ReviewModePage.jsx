import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  GitBranch,
  Layers,
  Loader2,
  Play,
  Presentation,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  Badge,
  CodeViewer,
  NoticeBanner,
  Panel,
} from "../components/ui/SharedUI";
import {
  ComponentCardDemo,
  IllustrativeCompositionPreview,
} from "../components/demo/ComponentPreviews";
import {
  ARCHITECTURE_STAGES,
  COMPLETED_MILESTONES,
  DEMO_PROMPTS,
  PENDING_ROADMAP,
  PROJECT_INFO,
} from "../data/demoData";
import {
  analyzePrompt,
  evaluatePromptIntelligence,
  generateUI,
  runRepairDemo,
} from "../services/api";

export default function ReviewModePage({
  healthState,
  metaState,
  designSystem,
  onExitReview,
}) {
  const [prompt, setPrompt] = useState(DEMO_PROMPTS[0].prompt);
  const [loadingGen, setLoadingGen] = useState(false);
  const [genError, setGenError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [quality, setQuality] = useState(null);
  const [generation, setGeneration] = useState(null);

  const [repairLoading, setRepairLoading] = useState(false);
  const [repairResult, setRepairResult] = useState(null);

  const isHealthy = healthState.data?.status === "ok";
  const mode = metaState.data?.mode || "mock";

  async function handleLiveDemoRun(targetPrompt = prompt) {
    setGenError(null);
    setLoadingGen(true);
    try {
      const [aRes, qRes, gRes] = await Promise.all([
        analyzePrompt(targetPrompt),
        evaluatePromptIntelligence(targetPrompt),
        generateUI(targetPrompt),
      ]);
      setAnalysis(aRes.data);
      setQuality(qRes.data);
      setGeneration(gRes.data);
    } catch (err) {
      setGenError(err.message);
    } finally {
      setLoadingGen(false);
    }
  }

  async function handleRepairTrigger() {
    setRepairLoading(true);
    try {
      const res = await runRepairDemo(prompt);
      setRepairResult(res.data);
    } catch (err) {
      setGenError(err.message);
    } finally {
      setRepairLoading(false);
    }
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Review Header Banner */}
      <Panel className="border-purple-500/30 bg-gradient-to-r from-[#0e172e] via-[#10152b] to-[#191130] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="purple">
                <Presentation className="h-3.5 w-3.5" />
                Mid-Review Demonstration Mode
              </Badge>
              <Badge tone={isHealthy ? "emerald" : "rose"}>
                <Activity className="h-3.5 w-3.5" />
                {isHealthy ? "Backend Online" : "Backend Offline"}
              </Badge>
              <Badge tone={mode === "mock" ? "amber" : "blue"}>
                Mode: {mode.toUpperCase()}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {PROJECT_INFO.name} — {PROJECT_INFO.tagline}
            </h1>
            <p className="text-sm text-slate-300">
              {PROJECT_INFO.subtitle} · Presented by{" "}
              <strong className="text-white">{PROJECT_INFO.developer}</strong> (
              {PROJECT_INFO.role})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={PROJECT_INFO.repositoryUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-500/50 hover:text-white"
            >
              <GitBranch className="h-3.5 w-3.5 text-purple-400" />
              Branch: {PROJECT_INFO.branch}
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>
            <button
              type="button"
              onClick={onExitReview}
              className="rounded-lg border border-blue-500/40 bg-blue-600/20 px-3.5 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-600/30"
            >
              Exit Review Mode
            </button>
          </div>
        </div>
      </Panel>

      {/* 1. Scope & Individual Contribution Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Panel className="p-5 lg:col-span-7 space-y-3">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-blue-400" />
            <h2 className="text-base font-semibold text-white">
              Individual Contribution Summary (Role 1)
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            This prototype demonstrates the completed{" "}
            <strong className="text-white">Role 1 backend and design system</strong>{" "}
            deliverables on branch <code className="text-blue-300">Uttej</code>.
            It does not claim that full multi-member team integration or live
            production deployment is complete.
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1">
            {COMPLETED_MILESTONES.map((m) => (
              <div
                key={m.title}
                className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/50 p-3"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <div>
                  <p className="text-xs font-semibold text-slate-100">
                    {m.title}
                  </p>
                  <p className="font-mono text-[10px] text-blue-400">
                    {m.source}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5 lg:col-span-5 space-y-3">
          <h2 className="text-base font-semibold text-white">
            Live Backend Health & Configuration
          </h2>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <span className="text-slate-400">Health Endpoint</span>
              <span className="font-mono font-semibold text-emerald-300">
                {healthState.data
                  ? `${healthState.data.status} (${healthState.data.service})`
                  : "Unreachable"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <span className="text-slate-400">Active Mode</span>
              <span className="font-mono font-semibold text-amber-300">
                {mode} ({metaState.data?.model || "deterministic-mock"})
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <span className="text-slate-400">Design System Registry</span>
              <span className="font-mono font-semibold text-blue-300">
                {metaState.data?.componentCount ?? 10} components (@auragen/ui)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <span className="text-slate-400">Repair Budget</span>
              <span className="font-mono font-semibold text-purple-300">
                Up to {metaState.data?.maxRepairs ?? 2} automatic repairs
              </span>
            </div>
          </div>
        </Panel>
      </div>

      {/* 2. Live Interactive Demo: Playground + Prompt Intelligence */}
      <Panel className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <h2 className="text-base font-semibold text-white">
              Live Interactive Generation & Prompt Intelligence Demo
            </h2>
          </div>
          <Badge tone={mode === "mock" ? "amber" : "purple"}>
            {mode === "mock"
              ? "Deterministic Mock Mode (No External API Cost)"
              : "Live Mode"}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          {DEMO_PROMPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPrompt(item.prompt);
                handleLiveDemoRun(item.prompt);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                prompt === item.prompt
                  ? "border-blue-500 bg-blue-600/20 text-blue-200"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Review mode live prompt"
            className="flex-1 rounded-lg border border-slate-700 bg-[#070b14] px-3.5 py-2.5 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleLiveDemoRun(prompt)}
            disabled={loadingGen}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-purple-500 disabled:opacity-50"
          >
            {loadingGen ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Run Analyze + Score + Generate
          </button>
        </div>

        {genError ? (
          <NoticeBanner tone="error" title="Demo Request Error">
            {genError}
          </NoticeBanner>
        ) : null}

        {analysis || generation || quality ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              {quality ? (
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">
                      Prompt Intelligence (Heuristic)
                    </span>
                    <Badge tone={quality.score >= 60 ? "emerald" : "rose"}>
                      {quality.score}/100 ({quality.level})
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400">{quality.message}</p>
                </div>
              ) : null}

              {analysis ? (
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-300">
                    Intents & Recommended Components
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.intents.map((i) => (
                      <Badge key={i} tone="purple">
                        {i}
                      </Badge>
                    ))}
                    {analysis.components.map((c) => (
                      <Badge key={c} tone="blue">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              <IllustrativeCompositionPreview
                components={analysis?.components || []}
                mockOutput={generation?.output || null}
                promptText={prompt}
              />
            </div>

            <div className="space-y-3 lg:col-span-7">
              {generation?.output ? (
                <CodeViewer
                  code={generation.output.code}
                  filename={`${generation.output.componentName}.jsx`}
                  title={
                    mode === "mock"
                      ? "Actual Backend JSX (Deterministic Mock)"
                      : "Actual Backend JSX (Live Output)"
                  }
                />
              ) : null}
            </div>
          </div>
        ) : null}
      </Panel>

      {/* 3. Design System Component Library Showcase */}
      <Panel className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-blue-400" />
            <h2 className="text-base font-semibold text-white">
              Registered Design System Components (10)
            </h2>
          </div>
          <span className="text-xs text-purple-300">
            Visuals are Frontend Demonstration Equivalents
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {(designSystem?.components || []).map((comp) => (
            <div
              key={comp.name}
              className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-900/50 p-3.5 space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-semibold text-blue-300">
                    {comp.name}
                  </span>
                  <span className="text-[10px] uppercase text-slate-500">
                    {comp.category}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-400">
                  {comp.description}
                </p>
              </div>
              <div className="rounded border border-slate-800 bg-[#080e1c] p-2.5">
                <ComponentCardDemo name={comp.name} />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* 4. Validation & Repair + Architecture */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-purple-400" />
              <h2 className="text-sm font-semibold text-white">
                Validation & Automatic Repair Proof
              </h2>
            </div>
            <button
              type="button"
              onClick={handleRepairTrigger}
              disabled={repairLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
            >
              {repairLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Trigger Controlled Repair Demo
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Static Babel AST validation checks imports, props, bounds, and
            forbidden patterns (<code className="text-slate-300">eval</code>,{" "}
            <code className="text-slate-300">dangerouslySetInnerHTML</code>).
            Static analysis is not a complete security sandbox.
          </p>
          {repairResult ? (
            <div className="space-y-2">
              {repairResult.attempts.map((a, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <span className="text-slate-200">
                    Attempt {idx + 1} ({idx === 0 ? "Initial" : "Repaired"})
                  </span>
                  <Badge tone={a.valid ? "emerald" : "rose"}>
                    {a.valid
                      ? "Valid (0 errors)"
                      : `Invalid (${a.diagnostics.map((d) => d.code).join(", ")})`}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldAlert className="h-4 w-4 text-purple-400" />
              <span>Click Trigger Controlled Repair Demo to verify live.</span>
            </div>
          )}
        </Panel>

        <Panel className="p-5 space-y-4">
          <h2 className="border-b border-slate-800 pb-3 text-sm font-semibold text-white">
            Architecture & Pending Team Roadmap
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {ARCHITECTURE_STAGES.map((stage, i) => (
              <React.Fragment key={stage.id}>
                <span className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200">
                  {stage.step}. {stage.title}
                </span>
                {i < ARCHITECTURE_STAGES.length - 1 ? (
                  <ArrowRight className="h-3 w-3 text-slate-600" />
                ) : null}
              </React.Fragment>
            ))}
          </div>
          <div className="space-y-1.5 pt-1">
            {PENDING_ROADMAP.map((r) => (
              <div key={r.title} className="flex items-center gap-2 text-xs text-slate-300">
                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{r.title}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
