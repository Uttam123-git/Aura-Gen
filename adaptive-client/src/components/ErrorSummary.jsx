"use client";

import { AlertCircle } from "lucide-react";

import {
  collectValidationIssues,
  focusField
} from "../financial/accessibility.mjs";

export function ErrorSummary({
  sections,
  errors
}) {
  const issues = collectValidationIssues(
    sections,
    errors
  );

  if (!issues.length) return null;

  return (
    <section
      aria-labelledby="validation-summary-heading"
      className="space-y-4 rounded-xl border border-red-500/30 bg-red-500/10 p-5"
    >
      <div className="flex items-center gap-3 text-red-300">
        <AlertCircle aria-hidden="true" />

        <h3
          id="validation-summary-heading"
          className="font-semibold"
        >
          Please correct {issues.length} fields
        </h3>
      </div>

      <ul className="space-y-3">
        {issues.map(issue => (
          <li key={issue.name}>
            <button
              type="button"
              onClick={() => focusField(issue.name)}
              className="text-left text-sm text-red-200 underline underline-offset-4"
            >
              {issue.label}: {issue.message}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
