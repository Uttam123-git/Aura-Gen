import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  GitBranch,
  Workflow,
} from "lucide-react";
import { Badge, Panel, SectionHeader } from "../components/ui/SharedUI";
import {
  ARCHITECTURE_STAGES,
  COMPLETED_MILESTONES,
  PENDING_ROADMAP,
  PROJECT_INFO,
} from "../data/demoData";

export default function ArchitecturePage() {
  const [selectedStageId, setSelectedStageId] = useState(
    ARCHITECTURE_STAGES[0].id
  );

  const selectedStage =
    ARCHITECTURE_STAGES.find((s) => s.id === selectedStageId) ||
    ARCHITECTURE_STAGES[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="System Architecture & Roadmap"
        title="AuraGen End-to-End Pipeline & Project Progress"
        description="Interactive view of the nine-stage adaptive UI generation pipeline, verified Role 1 deliverables on branch Uttej, and remaining team milestones."
        actions={
          <a
            href={PROJECT_INFO.repositoryUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-white"
          >
            <GitBranch className="h-3.5 w-3.5 text-purple-400" />
            GitHub ({PROJECT_INFO.branch})
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>
        }
      />

      {/* Interactive Architecture Diagram */}
      <Panel className="p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Workflow className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Interactive Pipeline Diagram (Click any stage to inspect)
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Natural-Language Request → Validated UI Response
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ARCHITECTURE_STAGES.map((stage, idx) => {
            const active = stage.id === selectedStage.id;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`group flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    active
                      ? "border-blue-500 bg-gradient-to-br from-blue-600/20 to-purple-600/20 text-white shadow-md shadow-blue-950/40"
                      : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <span className="font-mono text-[10px] font-semibold text-blue-400">
                    Stage {stage.step}
                  </span>
                  <span className="mt-0.5 text-xs font-semibold">
                    {stage.title}
                  </span>
                </button>
                {idx < ARCHITECTURE_STAGES.length - 1 ? (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-600 sm:block" />
                ) : null}
              </React.Fragment>
            );
          })}
        </div>

        {/* Selected Stage Inspector */}
        <div className="rounded-xl border border-blue-500/25 bg-[#080e1c] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-semibold text-blue-400">
                STAGE {selectedStage.step}
              </span>
              <h3 className="mt-0.5 text-lg font-semibold text-white">
                {selectedStage.title}
              </h3>
            </div>
            <Badge tone="purple">{selectedStage.module}</Badge>
          </div>
          <p className="mt-2 text-sm font-medium text-slate-200">
            {selectedStage.summary}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {selectedStage.details}
          </p>
        </div>
      </Panel>

      {/* Milestones & Pending Work */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Completed Milestones (Role 1 — Verified)
            </h2>
            <Badge tone="emerald">{COMPLETED_MILESTONES.length} Completed</Badge>
          </div>
          <div className="space-y-3">
            {COMPLETED_MILESTONES.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/50 p-3.5"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <h3 className="text-xs font-semibold text-slate-100">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.detail}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-blue-400">
                    {item.source}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Pending Project Work & Next Phases
            </h2>
            <Badge tone="amber">{PENDING_ROADMAP.length} Pending</Badge>
          </div>
          <div className="space-y-3">
            {PENDING_ROADMAP.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/50 p-3.5"
              >
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-100">
                      {item.title}
                    </h3>
                    <Badge
                      tone={
                        item.priority === "High"
                          ? "rose"
                          : item.priority === "Medium"
                            ? "amber"
                            : "slate"
                      }
                    >
                      {item.priority}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
