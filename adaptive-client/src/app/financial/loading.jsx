import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div
        role="status"
        aria-live="polite"
        className="space-y-4 text-center"
      >
        <LoaderCircle
          size={36}
          aria-hidden="true"
          className="mx-auto animate-spin text-indigo-400"
        />

        <h1 className="text-xl font-semibold">
          Loading AuraGen
        </h1>

        <p className="text-sm text-slate-400">
          Preparing your application workspace.
        </p>
      </div>
    </main>
  );
}
