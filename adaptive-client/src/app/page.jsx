import {
  Activity,
  BrainCircuit,
  MousePointer2,
  ShieldCheck,
  Timer,
  AlertCircle,
  Layers3,
  Workflow
} from "lucide-react";

const signals = [
  {
    title: "Rage clicks",
    icon: MousePointer2,
    description: "Repeated interaction patterns"
  },
  {
    title: "Cursor movement",
    icon: Activity,
    description: "Velocity and direction analysis"
  },
  {
    title: "Hesitation",
    icon: Timer,
    description: "Field interaction timing"
  },
  {
    title: "Input errors",
    icon: AlertCircle,
    description: "Validation failure patterns"
  }
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500/15 p-3">
              <BrainCircuit className="text-indigo-400" />
            </div>

            <div>
              <h1 className="text-xl font-bold">AuraGen</h1>
              <p className="text-xs text-slate-400">
                Adaptive Intelligence
              </p>
            </div>
          </div>

          <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400">
            Development preview
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <p className="mb-4 text-sm font-semibold tracking-widest text-indigo-400">
          HUMAN-CENTERED INTERFACES
        </p>

        <h2 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Interfaces that adapt to you.
        </h2>

        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
          AuraGen observes behavioral friction and aims to transform
          complex workflows into simpler, personalized experiences.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {signals.map(({ title, icon: Icon, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-white/10 bg-slate-900/60 p-5"
            >
              <Icon className="mb-5 text-indigo-400" />

              <h3 className="font-semibold">{title}</h3>

              <p className="mt-2 text-sm text-slate-400">
                {description}
              </p>

              <p className="mt-5 text-3xl font-bold">--</p>

              <p className="mt-2 text-xs text-slate-500">
                Awaiting browser integration
              </p>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 lg:col-span-2">
            <div className="flex items-center gap-3">
              <Layers3 className="text-indigo-400" />
              <h3 className="text-lg font-semibold">
                Adaptive workspace
              </h3>
            </div>

            <div className="mt-6 rounded-xl border border-dashed border-slate-700 p-12 text-center">
              <Workflow className="mx-auto mb-4 text-slate-500" />

              <h4 className="font-semibold">
                Financial form workspace
              </h4>

              <p className="mt-2 text-sm text-slate-400">
                Financial workflow integration is pending.
              </p>
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
            <ShieldCheck className="mb-4 text-emerald-400" />

            <h3 className="text-lg font-semibold">
              Privacy by design
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              The telemetry protocol is designed to transmit
              behavioral metrics instead of private form values.
            </p>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-sm text-slate-400">
                Cognitive load score
              </p>

              <p className="mt-2 text-4xl font-bold">--</p>

              <p className="mt-2 text-xs text-slate-500">
                Backend connection pending
              </p>
            </div>
          </article>
        </div>
      </section>

      <footer className="border-t border-white/10 p-6 text-center text-xs text-slate-500">
        AuraGen — Adaptive UI Research and Engineering
      </footer>
    </main>
  );
}
