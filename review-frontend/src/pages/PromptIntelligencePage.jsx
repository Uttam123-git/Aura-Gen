import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Gauge,
  Info,
  Lightbulb,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  Badge,
  NoticeBanner,
  Panel,
  SectionHeader,
} from "../components/ui/SharedUI";
import { DEMO_PROMPTS } from "../data/demoData";
import { evaluatePromptIntelligence } from "../services/api";

const LEVEL_TONES = {
  excellent: "emerald",
  good: "blue",
  moderate: "amber",
  poor: "rose",
};

export default function PromptIntelligencePage() {
  const [prompt, setPrompt] = useState(DEMO_PROMPTS[4].prompt);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [evaluation, setEvaluation] = useState(null);

  async function runEvaluation(targetPrompt = prompt) {
    setError(null);
    setLoading(true);
    try {
      const res = await evaluatePromptIntelligence(targetPrompt);
      setEvaluation(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runEvaluation(DEMO_PROMPTS[4].prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePresetSelect(presetPrompt) {
    setPrompt(presetPrompt);
    runEvaluation(presetPrompt);
  }

  const score = evaluation?.score ?? 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Prompt Intelligence"
        title="Heuristic Prompt Quality Scoring"
        description="Evaluates natural-language prompts directly via backend promptIntelligence.js (POST /api/prompt-intelligence) to surface missing requirements before LLM generation."
        actions={
          <Badge tone="purple">
            Strategy: {evaluation?.strategy || "weighted-heuristic-scoring"}
          </Badge>
        }
      />

      <NoticeBanner tone="info" title="Transparency Note on Heuristic Scoring">
        This score (0–100) is computed deterministically by six weighted regex
        rules in <code className="text-blue-200">promptIntelligence.js</code>{" "}
        (objective, audience, components, behavior, design, detail). It is a
        lightweight planning aid — not LLM accuracy or a scientifically
        validated quality metric.
      </NoticeBanner>

      {/* Preset Comparison Strip */}
      <Panel className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Compare Demonstration Prompts
          </h2>
          <span className="text-xs text-slate-400">
            Try #5 (Detailed = 100) vs #6 (Vague = 20)
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {DEMO_PROMPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePresetSelect(item.prompt)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                prompt === item.prompt
                  ? "border-blue-500 bg-blue-600/20 text-blue-200"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="space-y-2 pt-1">
          <label
            htmlFor="intelligence-prompt-input"
            className="block text-xs font-medium text-slate-400"
          >
            Prompt under evaluation
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <textarea
              id="intelligence-prompt-input"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-1 rounded-lg border border-slate-700 bg-[#070b14] p-3 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <button
              type="button"
              onClick={() => runEvaluation(prompt)}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:from-blue-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Evaluate Prompt
            </button>
          </div>
        </div>

        {error ? (
          <NoticeBanner tone="error" title="Evaluation Failed">
            {error}
          </NoticeBanner>
        ) : null}
      </Panel>

      {evaluation ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Score Card */}
          <Panel className="p-6 lg:col-span-4 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-blue-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Prompt Quality Score
                </h2>
              </div>
              <Badge tone={LEVEL_TONES[evaluation.level] || "slate"}>
                {evaluation.level}
              </Badge>
            </div>

            <div className="flex items-end gap-2">
              <span className="text-5xl font-bold tracking-tight text-white">
                {score}
              </span>
              <span className="pb-1 text-lg text-slate-400">
                / {evaluation.maxScore}
              </span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  score >= 80
                    ? "bg-emerald-500"
                    : score >= 60
                      ? "bg-blue-500"
                      : score >= 40
                        ? "bg-amber-500"
                        : "bg-rose-500"
                }`}
                style={{ width: `${score}%` }}
              />
            </div>

            <div
              className={`rounded-lg border p-3.5 text-xs ${
                evaluation.readyForGeneration
                  ? "border-emerald-500/30 bg-emerald-950/25 text-emerald-200"
                  : "border-amber-500/30 bg-amber-950/25 text-amber-200"
              }`}
            >
              <p className="font-semibold">
                {evaluation.readyForGeneration
                  ? "Ready for Generation (Score ≥ 60)"
                  : "Needs More Detail Before Generation (Score < 60)"}
              </p>
              <p className="mt-1 opacity-90">{evaluation.message}</p>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-4">
              <p className="text-xs font-medium text-slate-400">
                Integrated Intent Analysis
              </p>
              <div className="flex flex-wrap gap-1.5">
                {evaluation.intents.length > 0 ? (
                  evaluation.intents.map((intent) => (
                    <Badge key={intent} tone="purple">
                      {intent}
                    </Badge>
                  ))
                ) : (
                  <Badge tone="slate">No specific intent matched</Badge>
                )}
              </div>
              <p className="pt-1 text-xs font-medium text-slate-400">
                Recommended Components
              </p>
              <div className="flex flex-wrap gap-1.5">
                {evaluation.recommendedComponents.length > 0 ? (
                  evaluation.recommendedComponents.map((comp) => (
                    <Badge key={comp} tone="blue">
                      {comp}
                    </Badge>
                  ))
                ) : (
                  <Badge tone="slate">All registry components eligible</Badge>
                )}
              </div>
            </div>
          </Panel>

          {/* Breakdown & Suggestions */}
          <div className="space-y-6 lg:col-span-8">
            <Panel className="p-5">
              <h2 className="border-b border-slate-800 pb-3 text-sm font-semibold text-slate-100">
                Requirement Completeness Breakdown
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Object.entries(evaluation.breakdown).map(([ruleName, detail]) => (
                  <div
                    key={ruleName}
                    className={`rounded-lg border p-3.5 ${
                      detail.matched
                        ? "border-emerald-500/25 bg-emerald-950/15"
                        : "border-slate-800 bg-slate-900/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {detail.matched ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-slate-500" />
                        )}
                        <span className="text-sm font-semibold capitalize text-slate-100">
                          {ruleName}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-slate-300">
                        {detail.score} / {detail.maxScore}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Panel className="p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-100">
                  Detected Strengths ({evaluation.strengths.length})
                </h3>
                {evaluation.strengths.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {evaluation.strengths.map((s) => (
                      <Badge key={s} tone="emerald">
                        {s}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No strengths detected yet.</p>
                )}

                <h3 className="pt-2 text-sm font-semibold text-slate-100">
                  Missing Requirements ({evaluation.missing.length})
                </h3>
                {evaluation.missing.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {evaluation.missing.map((m) => (
                      <Badge key={m} tone="amber">
                        {m}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-300">
                    All heuristic requirement dimensions are satisfied.
                  </p>
                )}
              </Panel>

              <Panel className="p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-400" />
                  <h3 className="text-sm font-semibold text-slate-100">
                    Improvement Suggestions
                  </h3>
                </div>
                {evaluation.suggestions.length > 0 ? (
                  <ul className="space-y-2">
                    {evaluation.suggestions.map((suggestion) => (
                      <li
                        key={suggestion}
                        className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-300"
                      >
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-emerald-300">
                    No missing requirements — prompt is ready for UI generation.
                  </p>
                )}
              </Panel>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
