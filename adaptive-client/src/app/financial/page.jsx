"use client";

import { ConnectionStatus } from "../../components/ConnectionStatus";
import { ErrorSummary } from "../../components/ErrorSummary";
import {
  collectValidationIssues,
  focusField
} from "../../financial/accessibility.mjs";

import { ContextDashboard } from "../../components/ContextDashboard";

import {
  useState,
  useCallback
} from "react";

import {
  MotionConfig,
  AnimatePresence,
  motion
} from "framer-motion";

import Link from "next/link";

import {
  BrainCircuit,
  Wallet,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  LoaderCircle
} from "lucide-react";

import {
  useFinancialForm
} from "../../financial/FinancialFormProvider";

import {
  financialSections,
  validateApplication
} from "../../financial/formSchema.mjs";

import {
  useTelemetry
} from "../../hooks/useTelemetry";

import {
  useAdaptation
} from "../../hooks/useAdaptation";

import {
  FrictionDashboard
} from "../../components/FrictionDashboard";

import {
  AdaptivePreview
} from "../../renderer/AdaptivePreview";

import {
  validateComponentTree
} from "../../renderer/treeValidator.mjs";

import {
  FinancialWizard
} from "../../wizard/FinancialWizard";

export default function FinancialPage() {
  const {
    state,
    summary,
    updateField,
    touchField,
    submit,
    adapt,
    restore,
    reset
  } = useFinancialForm();

  const {
    values,
    errors,
    submitted,
    mode
  } = state;

  const [enabled, setEnabled] = useState(false);
  const [notice, setNotice] = useState("");

  const controller = useAdaptation();

  const {
    adaptation,
    receiveResult,
    disconnect
  } = controller;

  const monitoring =
    enabled &&
    mode === "standard" &&
    adaptation.phase !== "ready" &&
    adaptation.phase !== "dismissed" &&
    adaptation.phase !== "active";

  const handleDisconnect = useCallback(() => {
    disconnect();
  }, [disconnect]);

  const {
    workspaceRef,
    reconnect,
    metrics,
    connection,
    serverResult,
    reportValidationError,
    reportSuccessfulClick,
    resetTelemetry
  } = useTelemetry({
    enabled: monitoring,
    onResult: receiveResult,
    onDisconnect: handleDisconnect
  });

  function toggleMonitoring() {
    if (enabled) {
      setEnabled(false);
      controller.reset();
      resetTelemetry();
      setNotice("Behavioral monitoring disabled.");
    } else {
      controller.reset();
      setEnabled(true);
      setNotice("");
    }
  }

  function acceptAdaptation() {
    const candidate = adaptation.candidate;

    if (!candidate) return;

    const validation = validateComponentTree(
      candidate.compiled
    );

    if (!validation.valid) {
      controller.reject();
      setEnabled(false);

      setNotice(
        "The generated interface did not pass frontend validation. " +
        "Your original form has been preserved."
      );

      return;
    }

    controller.accept();
    adapt();
    setNotice("");
  }

  function openManualWizard() {
    setEnabled(false);
    controller.reset();
    adapt();

    setNotice(
      "Guided mode opened manually. No AI generation was required."
    );
  }

  function restoreOriginal() {
    controller.restore();
    restore();
    setEnabled(false);
    resetTelemetry();

    setNotice(
      "Original interface restored. All answers have been preserved."
    );
  }

  function rejectAdaptation() {
    controller.reject();
    setEnabled(false);

    setNotice(
      "Interface proposal declined. Your original form is unchanged."
    );
  }

  function resetApplication() {
    setEnabled(false);
    controller.reset();
    resetTelemetry();
    reset();
    setNotice("Demo application reset.");
  }

  function submitApplication(event) {
    event.preventDefault();

    const validation = validateApplication(values);

    const issues = collectValidationIssues(
      financialSections,
      validation
    );

    if (issues.length > 0) {
      reportValidationError(issues[0].section);

      requestAnimationFrame(() => {
        focusField(issues[0].name);
      });
    } else {
      reportSuccessfulClick();
    }

    submit();
  }

  const inputClass =
    "w-full rounded-lg border border-slate-700 " +
    "bg-slate-950 p-3 focus:border-indigo-400";

  return (
    <main className="auragen-responsive min-h-screen bg-slate-950 text-slate-100">
      <a
        href="#application-workspace"
        className="auragen-skip-link"
      >
        Skip to application
      </a>
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <BrainCircuit className="text-indigo-400" />

            <div>
              <h1 className="font-bold">AuraGen Finance</h1>

              <p className="text-xs text-slate-400">
                Adaptive Intelligence
              </p>
            </div>
          </Link>

          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
            {mode === "adaptive"
              ? "Guided mode"
              : "Standard mode"}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-3 py-6 sm:px-5 sm:py-8">
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
          Educational demonstration only. Use fictional
          personal and financial information.
          No actual loan application is submitted.
        </div>

        <section className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-medium text-indigo-400">
              Intelligent financial workspace
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              Loan Application
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Complete your application using the standard
              form or conversational guided mode.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {mode === "standard" && (
              <button
                type="button"
                onClick={openManualWizard}
                className="flex items-center gap-2 rounded-lg border border-indigo-500/30 px-4 py-3 text-sm text-indigo-300"
              >
                <Sparkles size={16} />
                Guided mode
              </button>
            )}

            <button
              type="button"
              aria-pressed={monitoring}
              disabled={mode === "adaptive"}
              onClick={toggleMonitoring}
              className={
                "rounded-lg border px-4 py-3 text-sm disabled:opacity-40 " +
                (enabled
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-700 text-slate-300")
              }
            >
              Monitoring: {monitoring ? "On" : enabled ? "Paused" : "Off"}
            </button>
          </div>
        </section>

        <ConnectionStatus
          enabled={enabled}
          monitoring={monitoring}
          connection={connection}
          onRetry={reconnect}
          onManual={openManualWizard}
        />

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm"
          >
            {notice}
          </div>
        )}

        {adaptation.phase === "generating" &&
          mode === "standard" && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-5"
          >
            <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-400" />

            <div>
              <h3 className="font-semibold">
                Preparing an alternative interface
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                AuraGen detected behavioral friction.
                Your current form remains available.
              </p>
            </div>
          </div>
        )}

        {adaptation.phase === "ready" &&
          mode === "standard" && (
          <section className="space-y-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-6">
            <div className="flex items-center gap-3">
              <Sparkles className="text-indigo-400" />

              <h3 className="text-lg font-semibold">
                Would you prefer a simpler interface?
              </h3>
            </div>

            <p className="text-sm text-slate-300">
              An alternative interface has been generated.
              You can switch to a guided application without
              losing your existing answers.
            </p>

            <p className="text-sm text-slate-400">
              {adaptation.candidate?.explanation}
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={acceptAdaptation}
                className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold"
              >
                Switch to guided mode
              </button>

              <button
                type="button"
                onClick={rejectAdaptation}
                className="rounded-lg border border-slate-600 px-5 py-3"
              >
                Keep original form
              </button>
            </div>
          </section>
        )}

        {adaptation.phase === "failed" &&
          mode === "standard" && (
          <div role="alert" className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-5">
            <p className="text-sm">
              AI generation is currently unavailable.
              You can continue using the original form
              or open guided mode manually.
            </p>
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-4">
          <section
            id="application-workspace"
            aria-label="Financial application"
            tabIndex={-1}
            ref={workspaceRef}
            className="min-w-0 space-y-6 lg:col-span-3"
          >
            <MotionConfig reducedMotion="user">
              <AnimatePresence mode="wait">
                {mode === "adaptive" ? (
                  <motion.div
                    key="adaptive-workspace"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-6"
                  >
                    {adaptation.accepted && (
                      <AdaptivePreview
                        candidate={adaptation.accepted}
                        onRestore={restoreOriginal}
                      />
                    )}

                    <FinancialWizard
                      plan={adaptation.accepted?.wizardPlan ?? null}
                      onRestore={restoreOriginal}
                      onValidationError={reportValidationError}
                      onSuccessfulInteraction={reportSuccessfulClick}
                    />
                  </motion.div>
                ) : (
                  <motion.form
                    key="standard-workspace"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    noValidate
                    onSubmit={submitApplication}
                    className="space-y-6"
                  >
                <ErrorSummary
                  sections={financialSections}
                  errors={errors}
                />

                {financialSections.map(section => (
                  <article
                    key={section.id}
                    data-auragen-section={section.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6"
                  >
                    <div className="mb-6 flex items-center gap-3">
                      <Wallet className="text-indigo-400" />

                      <h3 className="text-lg font-semibold">
                        {section.title}
                      </h3>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      {section.fields.map(field => (
                        <div key={field.name}>
                          <label
                            htmlFor={field.name}
                            className="mb-2 block text-sm text-slate-300"
                          >
                            {field.label}
                            <span aria-hidden="true" className="ml-1 text-red-400">*</span>
                          </label>

                          {field.options ? (
                            <select
                              id={field.name}
                              value={values[field.name]}
                              required
                              onBlur={() => touchField(field.name)}
                              onChange={event =>
                                updateField(field.name, event.target.value)
                              }
                              aria-invalid={Boolean(errors[field.name])}
                              aria-describedby={
                                errors[field.name]
                                  ? `${field.name}-error`
                                  : undefined
                              }
                              className={inputClass}
                            >
                              <option value="">
                                Select an option
                              </option>

                              {field.options.map(option => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={field.name}
                              type={field.type}
                              min={field.min}
                              max={field.max}
                              maxLength={120}
                              required
                              autoComplete="off"
                              value={values[field.name]}
                              onBlur={() => touchField(field.name)}
                              onChange={event =>
                                updateField(field.name, event.target.value)
                              }
                              aria-invalid={Boolean(errors[field.name])}
                              aria-describedby={
                                errors[field.name]
                                  ? `${field.name}-error`
                                  : undefined
                              }
                              className={inputClass}
                            />
                          )}

                          {errors[field.name] && (
                            <p
                              id={`${field.name}-error`}
                              className="mt-2 text-xs text-red-400"
                            >
                              {errors[field.name]}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                ))}

                {Object.keys(errors).length > 0 && (
                  <div role="alert" className="flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
                    <AlertCircle className="shrink-0" />

                    <p>
                      Correct {Object.keys(errors).length}
                      {" "}invalid or incomplete fields.
                    </p>
                  </div>
                )}

                {submitted && (
                  <div role="status" className="flex gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
                    <CheckCircle2 className="shrink-0" />

                    <p>
                      Demo application validated successfully.
                      No information has been submitted to a lender.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold"
                  >
                    Validate application
                  </button>

                  <button
                    type="button"
                    onClick={resetApplication}
                    className="rounded-lg border border-slate-700 px-6 py-3"
                  >
                    Reset form
                  </button>
                </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </MotionConfig>
          </section>

          <aside className="space-y-5 lg:sticky lg:top-6">
            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="font-semibold">
                Application progress
              </h3>

              <p className="my-4 text-4xl font-bold">
                {summary.completion}%
              </p>

              <progress
                aria-label="Application completion"
                value={summary.completion}
                max={100}
                className="h-3 w-full accent-indigo-500"
              />

              <div className="mt-5 space-y-2 text-xs text-slate-400">
                <p>Mode: {mode}</p>
                <p>Interface transitions: {summary.adaptationCount}</p>
                <p>Generated proposals: {adaptation.generatedCount}</p>
              </div>
            </article>

            <ContextDashboard context={serverResult?.context} />

            <FrictionDashboard
              metrics={metrics}
              connection={connection}
              serverResult={serverResult}
            />

            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <ShieldCheck className="mb-3 text-emerald-400" />

              <h3 className="font-semibold">
                Privacy protection
              </h3>

              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Form values remain in browser memory.
                Only behavioral metrics and approved section identifiers are transmitted
                when monitoring is active.
                Monitoring pauses during guided mode.
              </p>
            </article>
          </aside>
        </div>
      </div>
    </main>
  );
}




