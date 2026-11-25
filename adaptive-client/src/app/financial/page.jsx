"use client";

import { useState } from "react";

import {
  BrainCircuit,
  Wallet,
  ShieldCheck,
  Activity,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import { useTelemetry } from "../../hooks/useTelemetry";

import {
  financialSections,
  createInitialValues,
  validateApplication,
  calculateCompletion
} from "../../financial/formSchema.mjs";

export default function FinancialPage() {
  const [values, setValues] = useState(createInitialValues);
  const [errors, setErrors] = useState({});
  const [enabled, setEnabled] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    workspaceRef,
    metrics,
    connection,
    serverResult,
    reportValidationError,
    reportFailedClick,
    reportSuccessfulClick
  } = useTelemetry({ enabled });

  const completion = calculateCompletion(values);

  function updateField(name, value) {
    setValues(previous => ({
      ...previous,
      [name]: value
    }));

    setErrors(previous => {
      const next = { ...previous };
      delete next[name];
      return next;
    });

    setSubmitted(false);
  }

  function submitApplication(event) {
    event.preventDefault();

    const nextErrors = validateApplication(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      reportValidationError();
      reportFailedClick();
      setSubmitted(false);
      return;
    }

    reportSuccessfulClick();
    setSubmitted(true);
  }

  function resetApplication() {
    setValues(createInitialValues());
    setErrors({});
    setSubmitted(false);
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-800 p-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrainCircuit className="h-9 w-9 text-indigo-400" />

            <div>
              <h1 className="text-xl font-bold">AuraGen Finance</h1>
              <p className="text-xs text-slate-400">
                Adaptive financial workspace
              </p>
            </div>
          </div>

          <a href="/" className="text-sm text-indigo-400">
            Back to dashboard
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-7xl p-6">
        <div className="mb-6 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
          <p className="text-sm text-indigo-200">
            Demonstration only. Use fictional information.
            No real loan application is submitted.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">
              Loan Application
            </h2>

            <p className="mt-2 text-slate-400">
              Complete the required financial information.
            </p>
          </div>

          <button
            type="button"
            aria-pressed={enabled}
            onClick={() => setEnabled(value => !value)}
            className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold"
          >
            {enabled ? "Disable adaptive monitoring" : "Enable adaptive monitoring"}
          </button>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-4">
          <section
            ref={workspaceRef}
            className="space-y-6 lg:col-span-3"
          >
            <form
              noValidate
              onSubmit={submitApplication}
              className="space-y-6"
            >
              {financialSections.map(section => (
                <article
                  key={section.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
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
                          <span className="ml-1 text-red-400">*</span>
                        </label>

                        {field.options ? (
                          <select
                            id={field.name}
                            value={values[field.name]}
                            required
                            aria-invalid={Boolean(errors[field.name])}
                            aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                            onChange={event =>
                              updateField(field.name, event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
                          >
                            <option value="">Select an option</option>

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
                            required
                            aria-invalid={Boolean(errors[field.name])}
                            aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                            value={values[field.name]}
                            onChange={event =>
                              updateField(field.name, event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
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
                    Please correct {Object.keys(errors).length} invalid or incomplete fields.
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
            </form>
          </section>

          <aside className="space-y-5 lg:sticky lg:top-6">
            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="font-semibold">
                Application progress
              </h3>

              <p className="my-4 text-4xl font-bold">
                {completion}%
              </p>

              <progress
                aria-label="Application completion"
                value={completion}
                max="100"
                className="h-3 w-full accent-indigo-500"
              />
            </article>

            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Activity className="text-indigo-400" />
                <h3 className="font-semibold">Live telemetry</h3>
              </div>

              <p className="mb-4 text-xs text-slate-400">
                Connection: {connection}
              </p>

              {Object.entries(metrics).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between border-b border-slate-800 py-3 text-sm"
                >
                  <span className="text-slate-400">{key}</span>
                  <span className="font-semibold">
                    {Math.round(value)}
                  </span>
                </div>
              ))}

              <p className="mt-4 text-xs text-slate-400">
                Backend status: {serverResult?.status || "Waiting"}
              </p>
            </article>

            <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <ShieldCheck className="mb-3 text-emerald-400" />

              <h3 className="font-semibold">Privacy protection</h3>

              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Form values remain in browser memory.
                Only behavioral metrics are transmitted when
                monitoring is enabled.
              </p>
            </article>
          </aside>
        </div>
      </div>
    </main>
  );
}
