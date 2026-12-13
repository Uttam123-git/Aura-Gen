"use client";

import { useTheme } from "../../components/ThemeProvider";

export default function SettingsPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">Settings</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Appearance, accessibility, and privacy configuration.
        </p>
      </div>

      <section className="ag-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">Theme Preference</h2>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Active resolved theme: <strong className="capitalize">{resolvedTheme}</strong>. Switching themes preserves form answers and WebSocket state.
        </p>
        <div className="flex flex-wrap gap-2">
          {["light", "dark", "system"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTheme(t)}
              className="rounded-lg border px-4 py-2 text-xs font-medium capitalize"
              style={{
                borderColor: theme === t ? "var(--accent)" : "var(--border)",
                background: theme === t ? "var(--accent-soft)" : "var(--surface-elevated)",
                color: theme === t ? "var(--accent)" : "var(--text-primary)",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="ag-card p-5 space-y-2 text-xs" style={{ color: "var(--text-secondary)" }}>
        <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Privacy & Security
        </h2>
        <p>
          Telemetry transmits only interaction metrics and section identifiers—never
          names, financial figures, or passwords. API keys remain strictly on the
          backend.
        </p>
      </section>
    </main>
  );
}
