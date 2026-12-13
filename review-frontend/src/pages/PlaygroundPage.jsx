import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Cpu,
  Eraser,
  Eye,
  FileJson,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  Badge,
  CodeViewer,
  JsonViewer,
  NoticeBanner,
  Panel,
  SectionHeader,
} from "../components/ui/SharedUI";
import { IllustrativeCompositionPreview } from "../components/demo/ComponentPreviews";
import { DEMO_PROMPTS } from "../data/demoData";
import {
  analyzePrompt,
  evaluatePromptIntelligence,
  generateUI,
} from "../services/api";

export default function PlaygroundPage({
  metaMode = "mock",
  designSystem,
  onGenerationRecorded,
  onNavigate,
}) {
  const [prompt, setPrompt] = useState(DEMO_PROMPTS[0].prompt);
  const [selectedExampleId, setSelectedExampleId] = useState(DEMO_PROMPTS[0].id);
  const [activeTab, setActiveTab] = useState("jsx");

  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [errorStatus, setErrorStatus] = useState(null);

  const [analysisResult, setAnalysisResult] = useState(null);
  const [qualityResult, setQualityResult] = useState(null);
  const [generationResult, setGenerationResult] = useState(null);
  const [lastTimings, setLastTimings] = useState({ analyzeMs: null, generateMs: null });

  const componentByName = new Map(
    (designSystem?.components || []).map((c) => [c.name, c])
  );

  function handleSelectExample(id) {
    setSelectedExampleId(id);
    const match = DEMO_PROMPTS.find((item) => item.id === id);
    if (match) {
      setPrompt(match.prompt);
      setErrorMsg(null);
      setErrorStatus(null);
    }
  }

  async function handleAnalyze() {
    setErrorMsg(null);
    setErrorStatus(null);
    setAnalyzing(true);

    try {
      const [analyzeRes, qualityRes] = await Promise.all([
        analyzePrompt(prompt),
        evaluatePromptIntelligence(prompt),
      ]);
      setAnalysisResult(analyzeRes.data);
      setQualityResult(qualityRes.data);
      setLastTimings((prev) => ({ ...prev, analyzeMs: analyzeRes.durationMs }));
    } catch (err) {
      setErrorMsg(err.message);
      setErrorStatus(err.status || null);
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleGenerate() {
    setErrorMsg(null);
    setErrorStatus(null);
    setGenerating(true);

    try {
      const [analyzeRes, qualityRes] = await Promise.all([
        analyzePrompt(prompt),
        evaluatePromptIntelligence(prompt),
      ]);
      setAnalysisResult(analyzeRes.data);
      setQualityResult(qualityRes.data);

      const genRes = await generateUI(prompt);
      setGenerationResult(genRes.data);
      setLastTimings({
        analyzeMs: analyzeRes.durationMs,
        generateMs: genRes.durationMs,
      });

      onGenerationRecorded?.({
        prompt,
        result: genRes.data,
        status: genRes.status,
        durationMs: genRes.durationMs,
        mode: metaMode,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      setErrorMsg(err.message);
      setErrorStatus(err.status || null);

      if (err.payload && typeof err.payload === "object" && "attempts" in err.payload) {
        setGenerationResult(err.payload);
        onGenerationRecorded?.({
          prompt,
          result: err.payload,
          status: err.status,
          durationMs: err.durationMs,
          mode: metaMode,
          timestamp: new Date().toISOString(),
        });
      }
    } finally {
      setGenerating(false);
    }
  }

  function handleClear() {
    setPrompt("");
    setSelectedExampleId("");
    setAnalysisResult(null);
    setQualityResult(null);
    setGenerationResult(null);
    setErrorMsg(null);
    setErrorStatus(null);
    setLastTimings({ analyzeMs: null, generateMs: null });
  }

  const activeExample = DEMO_PROMPTS.find((d) => d.id === selectedExampleId);
  const attempts = generationResult?.attempts || [];
  const allDiagnostics = attempts.flatMap((a, idx) =>
    (a.diagnostics || []).map((d) => ({ ...d, attempt: idx + 1 }))
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="AI Generation Playground"
        title="Adaptive React UI Generation Workbench"
        description="Analyze natural-language intent, resolve design-system components with negation awareness, and inspect validated React JSX output."
        actions={
          <Badge tone={metaMode === "mock" ? "amber" : "purple"}>
            <Cpu className="h-3.5 w-3.5" />
            {metaMode === "mock"
              ? "Mock Mode (Deterministic Preview)"
              : "Live LLM Provider Mode"}
          </Badge>
        }
      />

      {/* Split-pane workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT PANE: Prompt Controls & Intent Analysis */}
        <div className="space-y-5 xl:col-span-5">
          <Panel className="p-5 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="example-prompt-select"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Demonstration Prompt Presets
              </label>
              <select
                id="example-prompt-select"
                value={selectedExampleId}
                onChange={(e) => handleSelectExample(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="">Custom prompt...</option>
                {DEMO_PROMPTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              {activeExample ? (
                <p className="text-xs text-blue-300/90">{activeExample.highlight}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="playground-prompt-input"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Natural-Language UI Request
                </label>
                <span
                  className={`font-mono text-xs ${
                    prompt.length > 5000 ? "text-rose-400" : "text-slate-500"
                  }`}
                >
                  {prompt.length} / 5000
                </span>
              </div>
              <textarea
                id="playground-prompt-input"
                rows={5}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  setSelectedExampleId("");
                }}
                placeholder="Describe the React interface you want AuraGen to analyze and generate..."
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] p-3.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing || generating}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-500/40 bg-blue-500/15 px-3.5 py-2 text-sm font-medium text-blue-200 transition hover:bg-blue-500/25 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {analyzing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Analyze Intent
              </button>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating || analyzing}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-950/40 transition hover:from-blue-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
              >
                {generating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="h-4 w-4" />
                )}
                Generate UI
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={analyzing || generating}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-slate-500"
              >
                <Eraser className="h-4 w-4" />
                Clear
              </button>
            </div>

            {errorMsg ? (
              <NoticeBanner
                tone="error"
                title={
                  errorStatus
                    ? `Request Failed (HTTP ${errorStatus})`
                    : "Request Error"
                }
              >
                {errorMsg}
              </NoticeBanner>
            ) : null}
          </Panel>

          {/* Detected Intents + Prompt Quality Quick Summary */}
          <Panel className="p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-sm font-semibold text-slate-100">
                Intent Analysis & Component Resolution
              </h2>
              {lastTimings.analyzeMs != null ? (
                <span className="font-mono text-[11px] text-slate-400">
                  {lastTimings.analyzeMs} ms
                </span>
              ) : null}
            </div>

            {!analysisResult ? (
              <p className="text-xs text-slate-400">
                Click <strong className="text-slate-200">Analyze Intent</strong>{" "}
                or <strong className="text-slate-200">Generate UI</strong> to
                view detected intents, heuristic quality score, and recommended
                @auragen/ui components.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Detected Intents ({analysisResult.strategy})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {analysisResult.intents.length > 0 ? (
                      analysisResult.intents.map((intent) => (
                        <Badge key={intent} tone="purple">
                          {intent}
                        </Badge>
                      ))
                    ) : (
                      <Badge tone="slate">
                        No explicit rule matched — full registry exposed
                      </Badge>
                    )}
                  </div>
                </div>

                {qualityResult ? (
                  <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
                    <div>
                      <p className="text-xs text-slate-400">
                        Prompt Quality (Heuristic)
                      </p>
                      <p className="text-sm font-semibold text-white">
                        {qualityResult.score} / 100{" "}
                        <span className="ml-1 text-xs font-normal capitalize text-blue-300">
                          ({qualityResult.level})
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate("intelligence")}
                      className="text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      View breakdown →
                    </button>
                  </div>
                ) : null}

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Recommended Registry Components (
                    {analysisResult.components.length})
                  </p>
                  {analysisResult.components.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                      No narrow subset matched; systemPrompt.js exposes all 10
                      approved components.
                    </p>
                  ) : (
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {analysisResult.components.map((name) => {
                        const spec = componentByName.get(name);
                        return (
                          <div
                            key={name}
                            className="rounded-lg border border-slate-800 bg-slate-900/70 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-blue-300">
                                {name}
                              </span>
                              {spec?.category ? (
                                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                                  {spec.category}
                                </span>
                              ) : null}
                            </div>
                            {spec?.description ? (
                              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                                {spec.description}
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </Panel>
        </div>

        {/* RIGHT PANE: Generation Results, Validation, Preview, Raw JSON */}
        <div className="space-y-4 xl:col-span-7">
          <NoticeBanner
            tone={metaMode === "mock" ? "warning" : "purple"}
            title={
              metaMode === "mock"
                ? "Deterministic Mock Mode Active — No LLM Called"
                : "Live Provider Output"
            }
          >
            {metaMode === "mock"
              ? "Actual generated JSX below comes from the backend's deterministic mock adapter (AURAGEN_MOCK=1). The Illustrative Preview tab renders local frontend demonstration equivalents for recommended components without executing generated JSX."
              : "Generated JSX comes from the configured OpenAI provider on the backend. Source code is displayed safely as text and never executed in this browser context."}
          </NoticeBanner>

          {/* Status & Metrics Strip */}
          {generationResult ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Panel className="flex items-center gap-3 p-3.5">
                {generationResult.valid ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
                )}
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Validation Status
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {generationResult.valid ? "Valid JSX Contract" : "Validation Failed"}
                  </p>
                </div>
              </Panel>

              <Panel className="flex items-center gap-3 p-3.5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-blue-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Pipeline Attempts
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {attempts.length}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      ({Math.max(0, attempts.length - 1)} repairs)
                    </span>
                  </p>
                </div>
              </Panel>

              <Panel className="flex items-center gap-3 p-3.5">
                <Code2 className="h-5 w-5 shrink-0 text-purple-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Diagnostics / Time
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {allDiagnostics.length} issues
                    {lastTimings.generateMs != null
                      ? ` · ${lastTimings.generateMs} ms`
                      : ""}
                  </p>
                </div>
              </Panel>
            </div>
          ) : null}

          <Panel className="p-5">
            {/* Result View Tabs */}
            <div
              role="tablist"
              aria-label="Generation output views"
              className="mb-4 flex flex-wrap gap-2 border-b border-slate-800 pb-3"
            >
              {[
                { id: "jsx", label: "Generated JSX Source", icon: Code2 },
                { id: "validation", label: "Validation & Attempts", icon: ShieldCheck },
                { id: "preview", label: "Illustrative Preview", icon: Eye },
                { id: "json", label: "Raw JSON Response", icon: FileJson },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      active
                        ? "bg-blue-600/20 text-blue-200 ring-1 ring-blue-500/40"
                        : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === "jsx" ? (
              <div className="space-y-4">
                {generationResult?.output ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-xs">
                      <div>
                        <span className="text-slate-400">Component: </span>
                        <code className="font-mono font-semibold text-blue-300">
                          {generationResult.output.componentName}
                        </code>
                      </div>
                      <span className="text-slate-300">
                        {generationResult.output.explanation}
                      </span>
                    </div>
                    <CodeViewer
                      code={generationResult.output.code}
                      filename={`${generationResult.output.componentName || "GeneratedUI"}.jsx`}
                      title={
                        metaMode === "mock"
                          ? "Actual Generated JSX (Deterministic Mock Output)"
                          : "Actual Generated JSX (Live Output)"
                      }
                    />
                  </>
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-700 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                    Click <strong className="text-slate-200">Generate UI</strong>{" "}
                    to inspect the actual JSX returned by{" "}
                    <code className="text-blue-300">POST /api/generate</code>.
                  </div>
                )}
              </div>
            ) : null}

            {activeTab === "validation" ? (
              <div className="space-y-4">
                {attempts.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-400">
                    Run <strong className="text-slate-200">Generate UI</strong>{" "}
                    to inspect AST validation attempts and diagnostics.
                  </p>
                ) : (
                  <>
                    <div className="space-y-2.5">
                      {attempts.map((attempt, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-200">
                              Attempt {idx + 1}{" "}
                              {idx === 0 ? "(Initial Generation)" : `(Repair ${idx})`}
                            </span>
                            <Badge tone={attempt.valid ? "emerald" : "rose"}>
                              {attempt.valid ? "Valid" : "Invalid"}
                            </Badge>
                          </div>
                          {attempt.diagnostics?.length > 0 ? (
                            <ul className="mt-2 space-y-1.5">
                              {attempt.diagnostics.map((d, dIdx) => (
                                <li
                                  key={dIdx}
                                  className="rounded border border-rose-500/20 bg-rose-950/20 px-2.5 py-1.5 font-mono text-[11px] text-rose-200"
                                >
                                  <span className="font-semibold">{d.code}</span>
                                  {d.line ? ` (L${d.line}:C${d.column})` : ""}:{" "}
                                  {d.message}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-1.5 text-xs text-emerald-300/90">
                              0 validation diagnostics — passed output contract &
                              Babel AST checks.
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onNavigate("inspector")}
                        className="text-xs font-medium text-blue-400 hover:text-blue-300"
                      >
                        Open full Validation & Repair Inspector →
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : null}

            {activeTab === "preview" ? (
              <IllustrativeCompositionPreview
                components={analysisResult?.components || []}
                mockOutput={generationResult?.output || null}
                promptText={prompt}
              />
            ) : null}

            {activeTab === "json" ? (
              <div className="space-y-4">
                {generationResult ? (
                  <JsonViewer
                    data={generationResult}
                    title="POST /api/generate Response"
                  />
                ) : null}
                {analysisResult ? (
                  <JsonViewer
                    data={analysisResult}
                    title="POST /api/analyze Response"
                  />
                ) : null}
                {!generationResult && !analysisResult ? (
                  <p className="py-6 text-center text-sm text-slate-400">
                    No API responses captured yet.
                  </p>
                ) : null}
              </div>
            ) : null}
          </Panel>
        </div>
      </div>
    </div>
  );
}
