import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle, Send } from "lucide-react";

/**
 * Frontend Demonstration Equivalents for the 10 AuraGen Design System contracts.
 * These are local illustrative previews for review purposes — they are NOT the
 * final team @auragen/ui runtime package and never execute arbitrary generated JSX.
 */

export function DemoButton({ variant = "primary", size = "md", disabled = false, children, onClick }) {
  const variantCls = {
    primary: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white",
    secondary: "bg-[#475569] hover:bg-slate-600 text-white",
    danger: "bg-[#B91C1C] hover:bg-red-800 text-white",
  }[variant];

  const sizeCls = {
    sm: "px-2.5 py-1 text-xs",
    md: "px-3.5 py-1.5 text-sm",
    lg: "px-4 py-2 text-base",
  }[size];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-md font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50 ${variantCls} ${sizeCls}`}
    >
      {children}
    </button>
  );
}

export function ComponentCardDemo({ name }) {
  const [clicked, setClicked] = useState(0);
  const [email, setEmail] = useState("student@auragen.dev");
  const [country, setCountry] = useState("in");
  const [agreed, setAgreed] = useState(true);
  const [stepIndex, setStepIndex] = useState(1);
  const [progress, setProgress] = useState(60);

  switch (name) {
    case "Button":
      return (
        <div className="flex flex-wrap items-center gap-2">
          <DemoButton variant="primary" onClick={() => setClicked((c) => c + 1)}>
            Primary {clicked > 0 ? `(${clicked})` : ""}
          </DemoButton>
          <DemoButton variant="secondary" size="sm">
            Secondary
          </DemoButton>
          <DemoButton variant="danger" size="sm">
            Danger
          </DemoButton>
        </div>
      );

    case "Label":
      return (
        <div className="space-y-1">
          <label
            htmlFor="demo-label-sample"
            className="block text-sm font-medium text-slate-200"
          >
            Email address <span className="text-rose-400" aria-hidden="true">*</span>
          </label>
          <input
            id="demo-label-sample"
            type="text"
            readOnly
            value="Associated via htmlFor"
            className="w-full rounded-md border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-400"
          />
        </div>
      );

    case "TextInput":
      return (
        <div className="space-y-1.5">
          <label htmlFor="demo-text-input" className="block text-xs font-medium text-slate-300">
            Student Email <span className="text-rose-400">*</span>
          </label>
          <input
            id="demo-text-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={!email.includes("@")}
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
          />
          {!email.includes("@") ? (
            <p className="text-xs text-rose-400">Enter a valid email address.</p>
          ) : null}
        </div>
      );

    case "SelectField":
      return (
        <div className="space-y-1.5">
          <label htmlFor="demo-select-field" className="block text-xs font-medium text-slate-300">
            Country
          </label>
          <select
            id="demo-select-field"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
          >
            <option value="in">India</option>
            <option value="us">United States</option>
            <option value="uk">United Kingdom</option>
          </select>
        </div>
      );

    case "Checkbox":
      return (
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-[#2563EB]"
          />
          <span>I agree to the terms and conditions</span>
        </label>
      );

    case "Card":
      return (
        <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-3.5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-100">Account details</h4>
          <p className="mt-1 text-xs text-slate-400">
            Manage your profile information inside a semantic Card container.
          </p>
        </div>
      );

    case "Alert":
      return (
        <div className="space-y-2">
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-emerald-500/30 bg-[#F0FDF4]/10 px-3 py-2 text-xs text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <p className="font-semibold">Saved</p>
              <p className="opacity-90">Your changes were saved successfully.</p>
            </div>
          </div>
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-[#FFFBEB]/10 px-3 py-2 text-xs text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>Warning state communicates status with icon + text.</span>
          </div>
        </div>
      );

    case "Stepper": {
      const steps = ["Account", "Profile", "Review"];
      return (
        <div className="space-y-2.5">
          <ol className="flex flex-wrap items-center gap-2">
            {steps.map((label, idx) => {
              const active = idx === stepIndex;
              const done = idx < stepIndex;
              return (
                <li key={label} aria-current={active ? "step" : undefined}>
                  <button
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-blue-500 bg-blue-600/20 text-blue-200"
                        : done
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    <span className="font-mono">{idx + 1}.</span>
                    {label}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      );
    }

    case "ProgressBar":
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Profile completion</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Profile completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Adjust demo progress"
              className="w-full accent-blue-500"
            />
          </div>
        </div>
      );

    case "ChatBubble":
      return (
        <div className="space-y-2 text-xs">
          <div className="max-w-[85%] rounded-lg rounded-tl-none border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200">
            <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-purple-400">
              Assistant
            </p>
            How can I help you today?
          </div>
          <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-none border border-blue-500/30 bg-blue-600/20 px-3 py-2 text-blue-100">
            <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
              User
            </p>
            Create a three-step registration form.
          </div>
        </div>
      );

    default:
      return (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Info className="h-4 w-4" />
          <span>Preview unavailable for {name}</span>
        </div>
      );
  }
}

/**
 * Illustrative composition preview based strictly on the recommended registry
 * components returned by /api/analyze. Does NOT execute generated JSX code.
 */
export function IllustrativeCompositionPreview({
  components = [],
  mockOutput = null,
  promptText = "",
}) {
  const has = (name) => components.includes(name);

  if (components.length === 0 && !mockOutput) {
    return (
      <div className="rounded-lg border border-dashed border-slate-700 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
        Run <strong className="text-slate-200">Analyze Intent</strong> or{" "}
        <strong className="text-slate-200">Generate UI</strong> to see an illustrative
        preview of recommended registry components.
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#080e1c] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-medium text-purple-300">
            Illustrative Component Preview (Static Sandbox-Safe Equivalent)
          </span>
          <p className="mt-1 text-xs text-slate-400">
            Rendered from approved frontend demonstration equivalents for recommended
            components — generated JSX code is never executed with{" "}
            <code className="text-slate-300">eval</code> or{" "}
            <code className="text-slate-300">new Function</code>.
          </p>
        </div>
      </div>

      {mockOutput ? (
        <div className="rounded-lg border border-blue-500/25 bg-blue-950/20 p-3.5 text-xs text-blue-100">
          <p className="font-semibold text-blue-300">
            Backend Output Summary ({mockOutput.componentName})
          </p>
          <p className="mt-1 text-slate-300">{mockOutput.explanation}</p>
        </div>
      ) : null}

      {components.length === 0 ? (
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300">
          <p className="font-semibold text-slate-200">AuraGen Mock Preview</p>
          <p className="mt-1 text-slate-400">
            No specific component rules matched this request; the backend supplies all 10
            approved registry components to the prompt context.
          </p>
          {promptText ? (
            <p className="mt-2 rounded bg-slate-950 px-2.5 py-1.5 font-mono text-[11px] text-slate-400">
              {promptText}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-950/70 p-4">
          {has("Card") ? (
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
              <h3 className="text-sm font-semibold text-slate-100">Summary Card</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Illustrative Card container for grouped interface content.
              </p>
            </div>
          ) : null}

          {has("Stepper") ? <ComponentCardDemo name="Stepper" /> : null}
          {has("ProgressBar") ? <ComponentCardDemo name="ProgressBar" /> : null}

          {has("Alert") ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-blue-500/30 bg-blue-950/30 px-3 py-2 text-xs text-blue-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>Alert feedback banner triggered by feedback intent.</span>
            </div>
          ) : null}

          {has("ChatBubble") ? (
            <div className="space-y-2.5">
              <ComponentCardDemo name="ChatBubble" />
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  readOnly
                  value="Type a message..."
                  aria-label="Illustrative chat message input"
                  className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-400"
                />
                <DemoButton size="sm">
                  <Send className="mr-1 h-3 w-3" /> Send
                </DemoButton>
              </div>
            </div>
          ) : null}

          {(has("Label") || has("TextInput")) && !has("ChatBubble") ? (
            <div className="space-y-3">
              <ComponentCardDemo name="TextInput" />
            </div>
          ) : null}

          {has("SelectField") ? <ComponentCardDemo name="SelectField" /> : null}
          {has("Checkbox") ? <ComponentCardDemo name="Checkbox" /> : null}

          {has("Button") && !has("ChatBubble") ? (
            <div className="pt-1">
              <DemoButton variant="primary">Submit / Continue</DemoButton>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
