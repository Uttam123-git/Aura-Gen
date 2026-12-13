import React, { useState } from "react";
import { Loader2, Play, Terminal } from "lucide-react";
import {
  Badge,
  JsonViewer,
  NoticeBanner,
  Panel,
  SectionHeader,
} from "../components/ui/SharedUI";
import { sendRawApiRequest } from "../services/api";

const PRESETS = [
  {
    id: "health",
    label: "200 · GET /api/health",
    group: "Success",
    method: "GET",
    path: "/api/health",
    contentType: "application/json",
    body: "",
  },
  {
    id: "analyze-ok",
    label: "200 · POST /api/analyze (Negation Aware)",
    group: "Success",
    method: "POST",
    path: "/api/analyze",
    contentType: "application/json",
    body: JSON.stringify(
      { request: "Create a registration form, without checkbox." },
      null,
      2
    ),
  },
  {
    id: "generate-ok",
    label: "200 · POST /api/generate",
    group: "Success",
    method: "POST",
    path: "/api/generate",
    contentType: "application/json",
    body: JSON.stringify(
      { request: "Create a dashboard with a summary card." },
      null,
      2
    ),
  },
  {
    id: "intelligence-ok",
    label: "200 · POST /api/prompt-intelligence",
    group: "Success",
    method: "POST",
    path: "/api/prompt-intelligence",
    contentType: "application/json",
    body: JSON.stringify(
      {
        request:
          "Create a responsive registration form for students with email, password, validation and submit button.",
      },
      null,
      2
    ),
  },
  {
    id: "repair-ok",
    label: "200 · POST /api/repair-demo",
    group: "Success",
    method: "POST",
    path: "/api/repair-demo",
    contentType: "application/json",
    body: JSON.stringify(
      { request: "Create a dashboard with completion progress." },
      null,
      2
    ),
  },
  {
    id: "err-empty",
    label: "400 · Empty Request",
    group: "Controlled Errors",
    method: "POST",
    path: "/api/analyze",
    contentType: "application/json",
    body: JSON.stringify({ request: "   " }, null, 2),
  },
  {
    id: "err-extra",
    label: "400 · Unexpected Field",
    group: "Controlled Errors",
    method: "POST",
    path: "/api/generate",
    contentType: "application/json",
    body: JSON.stringify(
      { request: "Create a form", extraField: true },
      null,
      2
    ),
  },
  {
    id: "err-json",
    label: "400 · Malformed JSON",
    group: "Controlled Errors",
    method: "POST",
    path: "/api/generate",
    contentType: "application/json",
    body: "{invalid-json",
  },
  {
    id: "err-404",
    label: "404 · Unknown Route",
    group: "Controlled Errors",
    method: "GET",
    path: "/api/nonexistent",
    contentType: "application/json",
    body: "",
  },
  {
    id: "err-405",
    label: "405 · Wrong HTTP Method",
    group: "Controlled Errors",
    method: "GET",
    path: "/api/analyze",
    contentType: "application/json",
    body: "",
  },
  {
    id: "err-415",
    label: "415 · Unsupported Content-Type",
    group: "Controlled Errors",
    method: "POST",
    path: "/api/analyze",
    contentType: "text/plain",
    body: JSON.stringify({ request: "Create a form" }),
  },
];

export default function ApiConsolePage() {
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].id);
  const [method, setMethod] = useState(PRESETS[0].method);
  const [path, setPath] = useState(PRESETS[0].path);
  const [contentType, setContentType] = useState(PRESETS[0].contentType);
  const [rawBody, setRawBody] = useState(PRESETS[0].body);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  function applyPreset(preset) {
    setSelectedPreset(preset.id);
    setMethod(preset.method);
    setPath(preset.path);
    setContentType(preset.contentType);
    setRawBody(preset.body);
  }

  async function handleSend(e) {
    e.preventDefault();
    setLoading(true);
    const res = await sendRawApiRequest({
      method,
      path,
      contentType,
      rawBody,
    });
    setResult(res);
    setLoading(false);
  }

  const statusTone = !result
    ? "slate"
    : result.status >= 200 && result.status < 300
      ? "emerald"
      : result.status >= 400 && result.status < 500
        ? "amber"
        : "rose";

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="API Developer Console"
        title="Backend HTTP Contract Tester"
        description="Execute live requests against the AuraGen Node.js backend, inspect response status codes, measured duration, headers, and controlled error responses."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Presets + Request Builder */}
        <div className="space-y-5 xl:col-span-5">
          <Panel className="p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Success & Validation Error Presets
            </h2>
            <div className="space-y-3">
              {["Success", "Controlled Errors"].map((group) => (
                <div key={group} className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-400">
                    {group}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESETS.filter((p) => p.group === group).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                          selectedPreset === preset.id
                            ? "border-blue-500 bg-blue-600/20 text-blue-200"
                            : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel as="form" onSubmit={handleSend} className="p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Terminal className="h-4 w-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Request Configuration
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label
                  htmlFor="api-method"
                  className="mb-1 block text-xs text-slate-400"
                >
                  Method
                </label>
                <select
                  id="api-method"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 font-mono text-xs text-slate-100"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label
                  htmlFor="api-path"
                  className="mb-1 block text-xs text-slate-400"
                >
                  Endpoint Path (proxied to 127.0.0.1:8000)
                </label>
                <input
                  id="api-path"
                  type="text"
                  value={path}
                  onChange={(e) => setPath(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100"
                />
              </div>
            </div>

            {method !== "GET" ? (
              <>
                <div>
                  <label
                    htmlFor="api-content-type"
                    className="mb-1 block text-xs text-slate-400"
                  >
                    Content-Type Header
                  </label>
                  <input
                    id="api-content-type"
                    type="text"
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="api-body"
                    className="mb-1 block text-xs text-slate-400"
                  >
                    Request Body
                  </label>
                  <textarea
                    id="api-body"
                    rows={5}
                    value={rawBody}
                    onChange={(e) => setRawBody(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#070b14] p-3 font-mono text-xs text-slate-100"
                  />
                </div>
              </>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:from-blue-500 hover:to-purple-500 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Send Request
            </button>
          </Panel>
        </div>

        {/* Response Panel */}
        <div className="xl:col-span-7">
          <Panel className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <h2 className="text-sm font-semibold text-slate-100">
                HTTP Response Inspector
              </h2>
              {result ? (
                <div className="flex items-center gap-2">
                  <Badge tone={statusTone}>
                    HTTP {result.status || "ERR"} {result.statusText}
                  </Badge>
                  <Badge tone="blue">{result.durationMs} ms</Badge>
                </div>
              ) : null}
            </div>

            {!result ? (
              <div className="rounded-lg border border-dashed border-slate-700 bg-slate-900/30 p-10 text-center text-sm text-slate-400">
                Select a preset or configure a custom request, then click{" "}
                <strong className="text-slate-200">Send Request</strong>.
              </div>
            ) : result.networkError ? (
              <NoticeBanner tone="error" title="Network Failure">
                {result.networkError}
              </NoticeBanner>
            ) : (
              <div className="space-y-4">
                <JsonViewer
                  data={result.parsedBody ?? result.rawText}
                  title="Response Body"
                  maxHeight="max-h-[380px]"
                />
                <JsonViewer
                  data={result.headers}
                  title="Response Headers"
                  maxHeight="max-h-44"
                />
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
