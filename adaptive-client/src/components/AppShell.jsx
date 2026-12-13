"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  Gauge,
  Layers,
  LayoutDashboard,
  Menu,
  Monitor,
  Moon,
  Presentation,
  Settings,
  ShieldCheck,
  Sun,
  Terminal,
  Wand2,
  Workflow,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

const NAV_GROUPS = [
  {
    label: "WORKSPACE",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard },
      { href: "/financial", label: "Financial Application", icon: FileText },
      { href: "/playground", label: "AI Playground", icon: Wand2 },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { href: "/friction", label: "Friction Monitor", icon: Activity },
      { href: "/prompt-intelligence", label: "Prompt Intelligence", icon: Gauge },
      { href: "/analytics", label: "Adaptation Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "DEVELOPER TOOLS",
    items: [
      { href: "/components", label: "Component Library", icon: Layers },
      { href: "/validation", label: "AST Validation & Repair", icon: ShieldCheck },
      { href: "/api-console", label: "API Console", icon: Terminal },
    ],
  },
  {
    label: "PROJECT",
    items: [
      { href: "/architecture", label: "System Architecture", icon: Workflow },
      { href: "/review", label: "Review Mode", icon: Presentation },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({ children }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState({
    online: null,
    mode: "mock",
  });

  useEffect(() => {
    let active = true;
    async function checkBackend() {
      try {
        const [hRes, mRes] = await Promise.all([
          fetch("/api/health"),
          fetch("/api/meta"),
        ]);
        if (!active) return;
        const h = hRes.ok ? await hRes.json() : null;
        const m = mRes.ok ? await mRes.json() : null;
        setBackendStatus({
          online: h?.status === "ok",
          mode: m?.mode || "mock",
        });
      } catch {
        if (active) setBackendStatus({ online: false, mode: "mock" });
      }
    }
    checkBackend();
    return () => {
      active = false;
    };
  }, []);

  const cycleTheme = () => {
    const order = ["light", "dark", "system"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg)", color: "var(--text-primary)" }}>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-all duration-150 lg:static ${
          collapsed ? "lg:w-16" : "lg:w-60"
        } ${mobileOpen ? "w-60 translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        style={{
          background: "var(--sidebar-bg)",
          borderColor: "var(--border)",
        }}
      >
        <div
          className="flex h-14 items-center justify-between border-b px-3.5"
          style={{ borderColor: "var(--border)" }}
        >
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
              style={{ background: "var(--accent)" }}
            >
              AG
            </span>
            {!collapsed ? (
              <span className="truncate text-sm font-semibold tracking-tight">
                AuraGen AI
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1 lg:hidden"
            style={{ color: "var(--text-secondary)" }}
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded p-1 lg:inline-flex"
            style={{ color: "var(--text-secondary)" }}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed ? (
                <p
                  className="px-2.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {group.label}
                </p>
              ) : null}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition"
                    style={{
                      background: active ? "var(--accent-soft)" : "transparent",
                      color: active ? "var(--accent)" : "var(--text-secondary)",
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-6"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md border p-1.5 lg:hidden"
              style={{ borderColor: "var(--border)", color: "var(--text-primary)" }}
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
              Self-Healing Generative UI
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: "var(--border)",
                color:
                  backendStatus.online === true
                    ? "var(--success)"
                    : backendStatus.online === false
                      ? "var(--error)"
                      : "var(--text-secondary)",
              }}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>
                {backendStatus.online === true
                  ? "API Online"
                  : backendStatus.online === false
                    ? "API Offline"
                    : "Checking..."}
              </span>
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: "var(--border)",
                color:
                  backendStatus.mode === "live"
                    ? "var(--accent)"
                    : "var(--warning)",
              }}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>{backendStatus.mode === "live" ? "Live AI" : "Mock Mode"}</span>
            </span>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Switch theme (current: ${theme})`}
              title={`Theme: ${theme}`}
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface-elevated)",
                color: "var(--text-primary)",
              }}
            >
              {theme === "light" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : theme === "dark" ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Monitor className="h-3.5 w-3.5" />
              )}
              <span className="hidden capitalize sm:inline">{theme}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
