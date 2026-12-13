"use client";

import { useEffect, useState } from "react";

export default function ComponentLibraryPage() {
  const [manifest, setManifest] = useState(null);

  useEffect(() => {
    fetch("/api/design-system")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setManifest(d))
      .catch(() => {});
  }, []);

  return (
    <main className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-xl font-bold">Component Library</h1>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Approved @auragen/ui contracts loaded from GET /api/design-system ({manifest?.components?.length ?? 0} components).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(manifest?.components || []).map((c) => (
          <article key={c.name} className="ag-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-base font-semibold">{c.name}</h2>
              <span className="rounded border px-2 py-0.5 text-[11px] capitalize" style={{ borderColor: "var(--border)", color: "var(--accent)" }}>
                {c.category}
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {c.description}
            </p>
            <div className="text-xs">
              <strong>Props:</strong>{" "}
              <span className="font-mono">{Object.keys(c.props || {}).join(", ")}</span>
            </div>
            <pre className="ag-code overflow-auto rounded-lg p-3 text-xs">
              {c.example}
            </pre>
          </article>
        ))}
      </div>
    </main>
  );
}
