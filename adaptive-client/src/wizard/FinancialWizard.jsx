"use client";

import {
  useReducer,
  useMemo,
  useEffect,
  useRef
} from "react";

import {
  Bot,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Pencil
} from "lucide-react";

import {
  useFinancialForm
} from "../financial/FinancialFormProvider";

import {
  financialSections,
  validateField,
  validateApplication
} from "../financial/formSchema.mjs";

import {
  wizardQuestions,
  createWizardState,
  wizardReducer,
  getCurrentQuestion,
  getWizardProgress,
  REVIEW_INDEX
} from "./wizardState.mjs";

import {
  normalizeWizardPlan,
  applyWizardPlan
} from "./wizardPlan.mjs";

export function FinancialWizard({
  plan = null,
  onRestore,
  onValidationError,
  onSuccessfulInteraction
}) {
  const {
    state,
    updateField,
    touchField,
    submit
  } = useFinancialForm();

  const normalizedPlan = useMemo(
    () => normalizeWizardPlan(plan),
    [plan]
  );

  const questions = useMemo(
    () => applyWizardPlan(wizardQuestions, plan),
    [plan]
  );

  const [navigation, dispatch] = useReducer(
    (current, action) =>
      wizardReducer(current, action, questions),
    state.values,
    values => createWizardState(values, plan)
  );

  const headingRef = useRef(null);

  const question = getCurrentQuestion(navigation.index, questions);
  const progress = getWizardProgress(state.values);
  const reviewing = navigation.index === REVIEW_INDEX;

  const fieldError = question
    ? state.errors[question.name] || navigation.error
    : null;

  useEffect(() => {
    headingRef.current?.focus();
  }, [navigation.index]);

  function updateAnswer(value) {
    if (!question) return;

    updateField(question.name, value);

    dispatch({
      type: "CLEAR_ERROR"
    });
  }

  function next(event) {
    event.preventDefault();

    if (!question) return;

    touchField(question.name);

    const error = validateField(
      question,
      state.values[question.name]
    );

    if (error) {
      onValidationError?.(question?.sectionId ?? null);
    } else {
      onSuccessfulInteraction?.();
    }

    dispatch({
      type: "NEXT",
      values: state.values
    });
  }

  function finish() {
    const errors = validateApplication(state.values);

    submit();

    if (Object.keys(errors).length > 0) {
      onValidationError?.(question?.sectionId ?? null);

      dispatch({
        type: "RESUME",
        values: state.values
      });

      return;
    }

    onSuccessfulInteraction?.();
  }

  const inputClass =
    "w-full rounded-xl border border-slate-700 " +
    "bg-slate-950 p-4 text-base outline-none " +
    "focus:border-indigo-400";

  return (
    <section
      aria-label="Conversational financial application"
      className="overflow-hidden rounded-2xl border border-indigo-500/30 bg-slate-900"
    >
      <header className="border-b border-slate-800 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500/15 p-3">
              <Bot className="text-indigo-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                AuraGen Financial Assistant
              </h2>

              <p className="text-xs text-slate-400">
                {normalizedPlan.personalized ? "AI-personalized guided mode" : "Guided application mode"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRestore}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm"
          >
            Original form
          </button>
        </div>

        <div className="mt-6 flex justify-between text-sm">
          <span className="text-slate-400">
            {progress.completed} of {progress.total} answers completed
          </span>

          <span className="font-semibold text-indigo-400">
            {progress.percentage}%
          </span>
        </div>

        <progress
          aria-label="Wizard completion"
          value={progress.percentage}
          max={100}
          className="mt-3 h-2 w-full accent-indigo-500"
        />
      </header>

      <div className="space-y-6 p-6 md:p-8">
        {question && !reviewing && (
          <form noValidate onSubmit={next} data-auragen-section={question.sectionId} className="space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{question.sectionTitle}</span>

              <span>
                Question {navigation.index + 1} of {REVIEW_INDEX}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <Bot className="mt-2 shrink-0 text-indigo-400" />

              <div className="flex-1 rounded-2xl rounded-tl-sm bg-indigo-500/10 p-5">
                <h3
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-xl font-semibold outline-none"
                >
                  {question.question}
                </h3>

                <p
                  id="wizard-help"
                  className="mt-3 text-sm leading-relaxed text-slate-400"
                >
                  {question.help}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="wizard-answer"
                className="mb-3 block text-sm text-slate-300"
              >
                {question.label}
              </label>

              {question.options ? (
                <select
                  id="wizard-answer"
                  required
                  value={state.values[question.name]}
                  onChange={event => updateAnswer(event.target.value)}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={
                    fieldError
                      ? "wizard-help wizard-error"
                      : "wizard-help"
                  }
                  className={inputClass}
                >
                  <option value="">Choose an option</option>

                  {question.options.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="wizard-answer"
                  type={question.type}
                  min={question.min}
                  max={question.max}
                  maxLength={120}
                  required
                  autoComplete="off"
                  value={state.values[question.name]}
                  onChange={event => updateAnswer(event.target.value)}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={
                    fieldError
                      ? "wizard-help wizard-error"
                      : "wizard-help"
                  }
                  className={inputClass}
                />
              )}

              {fieldError && (
                <p
                  id="wizard-error"
                  role="alert"
                  className="mt-3 text-sm text-red-400"
                >
                  {fieldError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={navigation.index === 0}
                onClick={() => dispatch({ type: "BACK" })}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 disabled:opacity-30"
              >
                <ArrowLeft size={16} />
                Previous
              </button>

              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500"
              >
                {navigation.index === REVIEW_INDEX - 1
                  ? "Review application"
                  : "Continue"}

                <ArrowRight size={16} />
              </button>
            </div>

            {progress.percentage === 100 && (
              <button
                type="button"
                onClick={() => dispatch({
                  type: "REVIEW",
                  values: state.values
                })}
                className="text-sm text-indigo-400 underline"
              >
                Review all answers
              </button>
            )}
          </form>
        )}

        {reviewing && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="text-indigo-400" />

              <h3
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-semibold outline-none"
              >
                Review your application
              </h3>
            </div>

            <p className="text-sm text-slate-400">
              Check your answers before validating the demo application.
            </p>

            {financialSections.map(section => (
              <article
                key={section.id}
                className="rounded-xl border border-slate-800 bg-slate-950 p-5"
              >
                <h4 className="mb-4 font-semibold">
                  {section.title}
                </h4>

                <dl className="divide-y divide-slate-800">
                  {section.fields.map(field => (
                    <div
                      key={field.name}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <dt className="text-xs text-slate-400">
                          {field.label}
                        </dt>

                        <dd className="mt-1 break-words text-sm">
                          {state.values[field.name] || "Not answered"}
                        </dd>
                      </div>

                      <button
                        type="button"
                        aria-label={`Edit ${field.label}`}
                        onClick={() => dispatch({
                          type: "EDIT",
                          name: field.name
                        })}
                        className="shrink-0 rounded-lg border border-slate-700 p-2 text-slate-300"
                      >
                        <Pencil size={15} />
                      </button>
                    </div>
                  ))}
                </dl>
              </article>
            ))}

            {state.submitted ? (
              <div
                role="status"
                className="flex gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-emerald-300"
              >
                <CheckCircle2 className="shrink-0" />

                <p>
                  Demo application validated successfully.
                  No information has been submitted to a lender.
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={finish}
                className="w-full rounded-xl bg-indigo-600 p-4 font-semibold"
              >
                Validate application
              </button>
            )}
          </div>
        )}
      </div>

      <footer className="border-t border-slate-800 p-5 text-xs text-slate-400">
        Use fictional financial information only.
        Your answers remain in the shared browser form state.
      </footer>
    </section>
  );
}

