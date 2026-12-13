import React, { useState } from "react";
import { Layers, Palette, Search, ShieldCheck } from "lucide-react";
import {
  Badge,
  CodeViewer,
  NoticeBanner,
  Panel,
  SectionHeader,
} from "../components/ui/SharedUI";
import { ComponentCardDemo } from "../components/demo/ComponentPreviews";

export default function ComponentLibraryPage({ designSystem, loading, error }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const components = designSystem?.components || [];
  const categories = [
    "all",
    ...Array.from(new Set(components.map((c) => c.category).filter(Boolean))),
  ];

  const filtered = components.filter((comp) => {
    const matchesCategory =
      categoryFilter === "all" || comp.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      comp.name.toLowerCase().includes(q) ||
      comp.description.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const colorEntries = Object.entries(designSystem?.tokens?.colors || {});

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Design System Registry"
        title="AuraGen Component Library"
        description={`Loaded directly from backend GET /api/design-system (${designSystem?.importSource || "@auragen/ui"}, v${designSystem?.version || "1.0.0"}).`}
        actions={
          <Badge tone="blue">
            <Layers className="h-3.5 w-3.5" />
            {components.length} Registered Components
          </Badge>
        }
      />

      <NoticeBanner
        tone="purple"
        title="Declarative Backend Contracts vs. Frontend Demonstration Equivalents"
      >
        The backend registry stores declarative JSON component contracts, prop
        schemas, constraints, and accessibility rules — not executable React
        implementations. The interactive previews inside each card are clearly
        labeled frontend demonstration equivalents built for this review, not
        the final team <code className="text-purple-200">@auragen/ui</code>{" "}
        package.
      </NoticeBanner>

      {error ? (
        <NoticeBanner tone="error" title="Failed to Load Design System">
          {error}
        </NoticeBanner>
      ) : null}

      {/* Design Tokens Strip */}
      {colorEntries.length > 0 ? (
        <Panel className="p-5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Palette className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Centralized Design Tokens (tokens.js)
            </h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {colorEntries.map(([tokenName, hex]) => (
              <div
                key={tokenName}
                className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5"
              >
                <span
                  className="h-4 w-4 rounded border border-slate-600"
                  style={{ backgroundColor: hex }}
                />
                <span className="font-mono text-[11px] text-slate-300">
                  {tokenName}
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  {hex}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter components by name or purpose..."
            aria-label="Filter components"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                categoryFilter === cat
                  ? "border-blue-500 bg-blue-600/20 text-blue-200"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Panel className="p-8 text-center text-sm text-slate-400">
          Loading design system manifest from backend...
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {filtered.map((component) => {
            const propEntries = Object.entries(component.props || {});
            return (
              <Panel key={component.name} className="flex flex-col p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-mono text-lg font-semibold text-white">
                        {component.name}
                      </h3>
                      <Badge tone="blue">{component.category}</Badge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {component.description}
                    </p>
                  </div>
                </div>

                {/* Visual Demonstration Equivalent */}
                <div className="rounded-lg border border-slate-800 bg-[#080e1c] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                      Interactive Demo (Frontend Equivalent)
                    </span>
                  </div>
                  <ComponentCardDemo name={component.name} />
                </div>

                {/* Supported Props Table */}
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Supported Props ({propEntries.length})
                  </h4>
                  <div className="overflow-x-auto rounded-lg border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/90 text-[11px] uppercase text-slate-400">
                        <tr>
                          <th className="px-3 py-2">Prop</th>
                          <th className="px-3 py-2">Type</th>
                          <th className="px-3 py-2">Contract</th>
                          <th className="px-3 py-2">Values / Default</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {propEntries.map(([propName, spec]) => (
                          <tr key={propName} className="bg-slate-950/50">
                            <td className="px-3 py-2 font-mono font-medium text-blue-300">
                              {propName}
                            </td>
                            <td className="px-3 py-2 font-mono text-slate-300">
                              {spec.type}
                            </td>
                            <td className="px-3 py-2">
                              {spec.required ? (
                                <span className="text-rose-300">required</span>
                              ) : (
                                <span className="text-slate-400">optional</span>
                              )}
                            </td>
                            <td className="px-3 py-2 font-mono text-[11px] text-slate-400">
                              {spec.values
                                ? `[${spec.values.join(", ")}]`
                                : spec.default !== undefined
                                  ? `default: ${JSON.stringify(spec.default)}`
                                  : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Constraints & Accessibility */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Accessibility Rules
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
                      {component.accessibility.slice(0, 4).map((rule) => (
                        <li key={rule}>• {rule}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      Constraints
                    </p>
                    {component.constraints?.length ? (
                      <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
                        {component.constraints.map((rule) => (
                          <li key={rule}>• {rule}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-[11px] text-slate-500">
                        Validated via prop type, enum, and required-prop rules in
                        jsxValidator.js.
                      </p>
                    )}
                  </div>
                </div>

                {/* Usage Example */}
                <CodeViewer
                  code={component.example}
                  filename=""
                  title={`${component.name} Usage Example`}
                  allowDownload={false}
                  maxHeight="max-h-48"
                />
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
