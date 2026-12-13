import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Gauge,
  GitBranch,
  Layers,
  LayoutDashboard,
  Menu,
  Presentation,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Wand2,
  Workflow,
  X,
} from "lucide-react";
import { PROJECT_INFO } from "./data/demoData";
import {
  fetchDesignSystem,
  fetchHealth,
  fetchMeta,
} from "./services/api";
import OverviewPage from "./pages/OverviewPage";
import PlaygroundPage from "./pages/PlaygroundPage";
import PromptIntelligencePage from "./pages/PromptIntelligencePage";
import ComponentLibraryPage from "./pages/ComponentLibraryPage";
import ValidationInspectorPage from "./pages/ValidationInspectorPage";
import ArchitecturePage from "./pages/ArchitecturePage";
import ApiConsolePage from "./pages/ApiConsolePage";
import ReviewModePage from "./pages/ReviewModePage";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "playground", label: "AI Playground", icon: Wand2 },
  { id: "intelligence", label: "Prompt Intelligence", icon: Gauge },
  { id: "components", label: "Component Library", icon: Layers },
  { id: "inspector", label: "Validation & Repair", icon: ShieldCheck },
  { id: "architecture", label: "Architecture & Progress", icon: Workflow },
  { id: "console", label: "API Console", icon: Terminal },
];

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [healthState, setHealthState] = useState({
    loading: true,
    data: null,
    error: null,
    durationMs: null,
  });
  const [metaState, setMetaState] = useState({
    loading: true,
    data: null,
    error: null,
  });
  const [designState, setDesignState] = useState({
    loading: true,
    data: null,
    error: null,
  });

  const [latestGeneration, setLatestGeneration] = useState(null);

  const refreshBackendStatus = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, loading: true, error: null }));
    setMetaState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const [hRes, mRes] = await Promise.all([fetchHealth(), fetchMeta()]);
      setHealthState({
        loading: false,
        data: hRes.data,
        error: null,
        durationMs: hRes.durationMs,
      });
      setMetaState({
        loading: false,
        data: mRes.data,
        error: null,
      });
    } catch (err) {
      setHealthState({
        loading: false,
        data: null,
        error: err.message,
        durationMs: err.durationMs ?? null,
      });
      setMetaState({
        loading: false,
        data: null,
        error: err.message,
      });
    }
  }, []);

  const loadDesignSystem = useCallback(async () => {
    setDesignState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const dsRes = await fetchDesignSystem();
      setDesignState({
        loading: false,
        data: dsRes.data,
        error: null,
      });
    } catch (err) {
      setDesignState({
        loading: false,
        data: null,
        error: err.message,
      });
    }
  }, []);

  useEffect(() => {
    refreshBackendStatus();
    loadDesignSystem();
  }, [refreshBackendStatus, loadDesignSystem]);

  function handleNavigate(pageId) {
    setActivePage(pageId);
    setMobileMenuOpen(false);
  }

  const isHealthy = healthState.data?.status === "ok";
  const mode = metaState.data?.mode || "mock";

  return (
    <div className="auragen-grid-bg flex min-h-screen bg-[#070b14] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-800/80 bg-[#0a101f]/95 backdrop-blur-md transition-all duration-200 lg:static ${
          sidebarCollapsed ? "lg:w-[74px]" : "lg:w-64"
        } ${
          mobileMenuOpen ? "w-64 translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-sm font-bold text-white shadow-md shadow-blue-950/50">
              AG
            </div>
            {!sidebarCollapsed ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-white">
                  {PROJECT_INFO.name}
                </p>
                <p className="truncate text-[10px] font-medium text-blue-400">
                  Role 1 Workbench
                </p>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded p-1 text-slate-400 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden rounded-md border border-slate-800 bg-slate-900/70 p-1 text-slate-400 transition hover:text-white lg:inline-flex"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  active
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/15 text-white ring-1 ring-blue-500/35"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-blue-400" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed ? (
                  <span className="truncate">{item.label}</span>
                ) : null}
              </button>
            );
          })}

          <div className="my-3 border-t border-slate-800/80" />

          <button
            type="button"
            onClick={() => handleNavigate("review")}
            title={sidebarCollapsed ? "Review Mode" : undefined}
            aria-current={activePage === "review" ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-purple-500 ${
              activePage === "review"
                ? "bg-gradient-to-r from-purple-600/30 to-blue-600/25 text-white ring-1 ring-purple-500/50"
                : "border border-purple-500/25 bg-purple-950/20 text-purple-200 hover:bg-purple-900/30"
            }`}
          >
            <Presentation className="h-4 w-4 shrink-0 text-purple-400" />
            {!sidebarCollapsed ? <span>Review Mode</span> : null}
          </button>
        </nav>

        {/* Sidebar Footer */}
        {!sidebarCollapsed ? (
          <div className="border-t border-slate-800/80 p-3.5 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 text-slate-300">
              <GitBranch className="h-3.5 w-3.5 text-purple-400" />
              <span>Branch: {PROJECT_INFO.branch}</span>
            </div>
            <p className="mt-1 truncate text-slate-500">
              {PROJECT_INFO.developer}
            </p>
          </div>
        ) : null}
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#080d1a]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-400">
                {PROJECT_INFO.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                isHealthy
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-300"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>
                {healthState.loading
                  ? "Connecting..."
                  : isHealthy
                    ? "API Online"
                    : "API Offline"}
              </span>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                mode === "mock"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  : "border-purple-500/30 bg-purple-500/10 text-purple-300"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>{mode === "mock" ? "MOCK MODE" : "LIVE MODE"}</span>
            </div>

            <button
              type="button"
              onClick={refreshBackendStatus}
              title="Refresh backend status"
              aria-label="Refresh backend status"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  healthState.loading ? "animate-spin" : ""
                }`}
              />
              <span className="hidden md:inline">Sync</span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          {activePage === "overview" ? (
            <OverviewPage
              healthState={healthState}
              metaState={metaState}
              onRefreshStatus={refreshBackendStatus}
              onNavigate={handleNavigate}
            />
          ) : null}

          {activePage === "playground" ? (
            <PlaygroundPage
              metaMode={mode}
              designSystem={designState.data}
              onGenerationRecorded={setLatestGeneration}
              onNavigate={handleNavigate}
            />
          ) : null}

          {activePage === "intelligence" ? (
            <PromptIntelligencePage />
          ) : null}

          {activePage === "components" ? (
            <ComponentLibraryPage
              designSystem={designState.data}
              loading={designState.loading}
              error={designState.error}
            />
          ) : null}

          {activePage === "inspector" ? (
            <ValidationInspectorPage
              latestGeneration={latestGeneration}
              maxRepairs={metaState.data?.maxRepairs ?? 2}
            />
          ) : null}

          {activePage === "architecture" ? <ArchitecturePage /> : null}

          {activePage === "console" ? <ApiConsolePage /> : null}

          {activePage === "review" ? (
            <ReviewModePage
              healthState={healthState}
              metaState={metaState}
              designSystem={designState.data}
              onExitReview={() => handleNavigate("overview")}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
