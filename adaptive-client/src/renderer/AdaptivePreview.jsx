"use client";

import {
  lazy,
  Suspense
} from "react";

import {
  LoaderCircle,
  ShieldCheck
} from "lucide-react";

import {
  RendererBoundary
} from "./RendererBoundary";

const DynamicRenderer = lazy(
  () => import("./DynamicRenderer")
);

export function AdaptivePreview({
  candidate,
  onRestore
}) {
  if (!candidate) return null;

  return (
    <section className="mb-6 space-y-5 rounded-2xl border border-indigo-500/30 bg-slate-900 p-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="text-emerald-400" />

        <div>
          <h2 className="text-lg font-semibold">
            AI-generated interface
          </h2>

          <p className="text-xs text-slate-400">
            Secure declarative rendering preview
          </p>
        </div>
      </div>

      <p className="rounded-lg bg-slate-950 p-3 text-xs text-slate-400">
        Preview controls are disabled until trusted
        financial state bindings are integrated.
      </p>

      <RendererBoundary
        key={candidate.componentName}
        onRestore={onRestore}
      >
        <Suspense fallback={
          <div role="status" className="flex items-center gap-3 p-6">
            <LoaderCircle className="animate-spin text-indigo-400" />
            Loading adaptive renderer...
          </div>
        }>
          <DynamicRenderer compiled={candidate.compiled} />
        </Suspense>
      </RendererBoundary>
    </section>
  );
}
