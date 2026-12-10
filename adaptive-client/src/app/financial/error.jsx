"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function FinancialError({
  reset
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <section
        role="alert"
        className="w-full max-w-md space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <AlertTriangle
          size={36}
          aria-hidden="true"
          className="text-amber-400"
        />

        <h1 className="text-2xl font-bold">
          Workspace unavailable
        </h1>

        <p className="text-sm leading-relaxed text-slate-400">
          An unexpected interface error occurred.
          Try recovering the workspace.
          Unsaved answers may be lost if the page reloads.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold"
          >
            Try again
          </button>

          <Link
            href="/"
            className="rounded-lg border border-slate-700 px-5 py-3"
          >
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
