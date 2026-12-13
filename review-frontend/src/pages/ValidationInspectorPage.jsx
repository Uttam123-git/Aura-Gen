import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Loader2,
  Play,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  Badge,
  CodeViewer,
  NoticeBanner,
  Panel,
  SectionHeader,
} from "../components/ui/SharedUI";
import { DEMO_PROMPTS } from "../data/demoData";
import { runRepairDemo } from "../services/api";

function AttemptTimeline({ attempts = [], attemptResponses = null }) {
  if (!attempts.length) {
    return (
      <p className="py-6 text-center text-sm text-slate-400">
        No generation attempts recorded yet. Run a generation in the AI
        Generation Playground or trigger the Controlled Repair Scenario below.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {attempts.map((attempt, index) => {
        const isInitial = index === 0;
        const isLast = index === attempts.length - 1;
        const snapshot = attemptResponses?.[index];
        let parsedCode = null;
        if (snapshot?.rawResponse) {
          try {
            parsedCode = JSON.parse(snapshot.rawResponse)?.code || null;
          } catch {
            parsedCode = snapshot.rawResponse;
          }
        }

        return (
          <div
            key={index}
            className={`rounded-xl border p-4 ${
              attempt.valid
                ? "border-emerald-500/30 bg-emerald-950/10"
                : "border-rose-500/30 bg-rose-950/10"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {attempt.valid ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-400" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">
                    Attempt {index + 1}:{" "}
                    {isInitial
                      ? "Initial Generation Attempt"
                      : `Automatic Repair Attempt ${index}`}
                  </p>
                  <p className="text-xs text-slate-400">
                    {isLast
                      ? "Final validation outcome"
                      : "Diagnostics sent to buildRepairMessages()"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {snapshot?.repairPromptIncluded ? (
                  <Badge tone="purple">Repair Prompt Applied</Badge>
                ) : null}
                <Badge tone={attempt.valid ? "emerald" : "rose"}>
                  {attempt.valid ? "VALID" : "INVALID"}
                </Badge>
              </div>
            </div>

            {attempt.diagnostics?.length > 0 ? (
              <div className="mt-3 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                  Validation Diagnostics ({attempt.diagnostics.length})
                </p>
                {attempt.diagnostics.map((diag, dIdx) => (
                  <div
                    key={dIdx}
                    className="rounded-lg border border-rose-500/25 bg-[#070b14] px-3 py-2 font-mono text-xs text-rose-200"
                  >
                    <span className="font-semibold text-rose-300">
                      [{diag.code}]
                    </span>
                    {diag.line ? (
                      <span className="text-slate-400">
                        {" "}
                        Line {diag.line}, Col {diag.column}
                      </span>
                    ) : null}{" "}
                    — {diag.message}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-emerald-300">
                All structured JSON output contract and Babel AST JSX checks
                passed with 0 diagnostics.
              </p>
            )}

            {parsedCode ? (
              <div className="mt-3">
                <CodeViewer
                  code={parsedCode}
                  filename=""
                  title={`Attempt ${index + 1} Code Snapshot`}
                  allowDownload={false}
                  maxHeight="max-h-52"
                />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function ValidationInspectorPage({
  latestGeneration,
  maxRepairs = 2,
}) {
  const [demoPrompt, setDemoPrompt] = useState(DEMO_PROMPTS[2].prompt);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState(null);
  const [demoResult, setDemoResult] = useState(null);

  async function handleRunRepairDemo() {
    setDemoError(null);
    setDemoLoading(true);
    try {
      const res = await runRepairDemo(demoPrompt);
      setDemoResult(res.data);
    } catch (err) {
      setDemoError(err.message);
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Validation & Repair Inspector"
        title="AST Validation & Automatic Repair Diagnostics"
        description="Inspect actual per-attempt validation results returned by outputContract.js and jsxValidator.js, or trigger a controlled mock repair demonstration."
        actions={
          <Badge tone="blue">
            Max Configured Repairs: {maxRepairs} ({maxRepairs + 1} total attempts)
          </Badge>
        }
      />

      <NoticeBanner
        tone="warning"
        title="Security Boundary: Static Validation Is Not a Complete Security Sandbox"
      >
        AuraGen uses <code className="text-amber-200">@babel/parser</code>{" "}
        static AST analysis to reject disallowed imports,{" "}
        <code className="text-amber-200">dangerouslySetInnerHTML</code>,{" "}
        <code className="text-amber-200">eval</code>/
        <code className="text-amber-200">Function</code>, invalid props, and
        component mismatches. However, static validation cannot guarantee
        runtime safety — generated code must always be treated as untrusted and
        rendered only via an isolated, approved component pipeline.
      </NoticeBanner>

      {/* Real Latest Generation Run */}
      <Panel className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Latest Generation Run (From AI Playground)
            </h2>
          </div>
          {latestGeneration ? (
            <div className="flex items-center gap-2">
              <Badge tone={latestGeneration.result.valid ? "emerald" : "rose"}>
                {latestGeneration.result.valid ? "Final: Valid" : "Final: Invalid"}
              </Badge>
              <Badge tone="slate">HTTP {latestGeneration.status}</Badge>
            </div>
          ) : null}
        </div>

        {latestGeneration ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900/50 px-3.5 py-2.5 text-xs text-slate-300">
              <span className="font-semibold text-slate-400">Prompt: </span>
              {latestGeneration.prompt}
            </div>
            <AttemptTimeline attempts={latestGeneration.result.attempts || []} />
          </div>
        ) : (
          <p className="py-4 text-xs text-slate-400">
            No playground generation has been executed in this session yet. Run{" "}
            <strong className="text-slate-200">Generate UI</strong> in the AI
            Generation Playground to inspect real attempts here.
          </p>
        )}
      </Panel>

      {/* Controlled Repair Test Scenario */}
      <Panel className="p-5 space-y-4 border-purple-500/25">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-purple-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Controlled Automatic Repair Test Scenario (Simulated Provider)
              </h2>
              <p className="text-xs text-slate-400">
                Calls <code className="text-purple-300">POST /api/repair-demo</code>,
                which executes the real{" "}
                <code className="text-purple-300">generateValidatedUI</code>{" "}
                workflow with an injected mock provider that emits invalid JSX on
                attempt 1 and repairs it on attempt 2.
              </p>
            </div>
          </div>
          <Badge tone="purple">Controlled Simulation</Badge>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={demoPrompt}
            onChange={(e) => setDemoPrompt(e.target.value)}
            aria-label="Controlled repair demo prompt"
            className="flex-1 rounded-lg border border-slate-700 bg-[#070b14] px-3.5 py-2 text-sm text-slate-100 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
          />
          <button
            type="button"
            onClick={handleRunRepairDemo}
            disabled={demoLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:from-purple-500 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
          >
            {demoLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Run Controlled Repair Demo
          </button>
        </div>

        {demoError ? (
          <NoticeBanner tone="error" title="Repair Demo Error">
            {demoError}
          </NoticeBanner>
        ) : null}

        {demoResult ? (
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="purple">Provider: {demoResult.provider}</Badge>
              <Badge tone={demoResult.valid ? "emerald" : "rose"}>
                Final Result: {demoResult.valid ? "Repaired & Valid" : "Failed"}
              </Badge>
              <Badge tone="blue">
                Total Attempts: {demoResult.attempts?.length || 0}
              </Badge>
            </div>
            <AttemptTimeline
              attempts={demoResult.attempts || []}
              attemptResponses={demoResult.attemptResponses || null}
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-800 bg-slate-900/30 p-4 text-xs text-slate-400">
            <ShieldAlert className="h-4 w-4 shrink-0 text-purple-400" />
            <span>
              Click <strong>Run Controlled Repair Demo</strong> to watch
              outputContract.js and jsxValidator.js catch{" "}
              <code className="text-slate-300">DANGEROUS_HTML</code> and{" "}
              <code className="text-slate-300">COMPONENT_NAME_MISMATCH</code> on
              Attempt 1 and automatically repair on Attempt 2.
            </span>
          </div>
        )}
      </Panel>
    </div>
  );
}
