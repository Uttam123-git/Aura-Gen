import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Info,
  XCircle,
} from "lucide-react";

export function Panel({
  children,
  className = "",
  as: Component = "section",
}) {
  return (
    <Component
      className={`rounded-xl border border-slate-800/80 bg-[#0d1424]/90 shadow-lg shadow-black/20 ${className}`}
    >
      {children}
    </Component>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions = null,
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-50">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-400">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const BADGE_STYLES = {
  blue: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  purple: "border-purple-500/30 bg-purple-500/10 text-purple-300",
  emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  rose: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  slate: "border-slate-700 bg-slate-800/70 text-slate-300",
};

export function Badge({ children, tone = "slate", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        BADGE_STYLES[tone] || BADGE_STYLES.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function NoticeBanner({
  tone = "info",
  title,
  children,
  className = "",
}) {
  const styles = {
    info: {
      wrap: "border-blue-500/25 bg-blue-950/30 text-blue-100",
      icon: <Info className="h-4 w-4 shrink-0 text-blue-400" />,
    },
    warning: {
      wrap: "border-amber-500/30 bg-amber-950/30 text-amber-100",
      icon: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />,
    },
    error: {
      wrap: "border-rose-500/35 bg-rose-950/35 text-rose-100",
      icon: <XCircle className="h-4 w-4 shrink-0 text-rose-400" />,
    },
    purple: {
      wrap: "border-purple-500/30 bg-purple-950/30 text-purple-100",
      icon: <Info className="h-4 w-4 shrink-0 text-purple-400" />,
    },
  };
  const active = styles[tone] || styles.info;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${active.wrap} ${className}`}
    >
      <div className="mt-0.5">{active.icon}</div>
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? "mt-0.5 text-xs leading-relaxed opacity-90" : "text-xs leading-relaxed"}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function CodeViewer({
  code = "",
  filename = "GeneratedUI.jsx",
  title = "JSX Source",
  allowDownload = true,
  maxHeight = "max-h-[460px]",
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  function handleDownload() {
    if (!code) return;
    const blob = new Blob([code], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const lines = code ? code.split("\n") : [];

  return (
    <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#070b14]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/80 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-400" />
          <span className="font-mono text-xs text-slate-300">{title}</span>
          {filename ? (
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
              {filename}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!code}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
          {allowDownload ? (
            <button
              type="button"
              onClick={handleDownload}
              disabled={!code}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-purple-500/50 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Download .jsx
            </button>
          ) : null}
        </div>
      </div>
      <div className={`overflow-auto ${maxHeight}`}>
        {lines.length > 0 ? (
          <table className="w-full border-collapse font-mono text-xs leading-6">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-slate-900/50">
                  <td className="w-10 select-none border-r border-slate-800/70 px-3 text-right text-slate-600">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre px-4 text-slate-200">{line || " "}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-4 text-xs text-slate-500">No source code available.</p>
        )}
      </div>
    </div>
  );
}

export function JsonViewer({ data, title = "JSON Payload", maxHeight = "max-h-96" }) {
  const formatted =
    typeof data === "string" ? data : JSON.stringify(data, null, 2);

  return (
    <CodeViewer
      code={formatted || ""}
      filename=""
      title={title}
      allowDownload={false}
      maxHeight={maxHeight}
    />
  );
}
