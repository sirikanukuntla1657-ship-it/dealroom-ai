"use client";

import React from "react";
import {
  AlertTriangle,
  Building2,
  Database,
  Loader2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { InteractionStage } from "@/lib/types";
import { STAGE_META } from "@/lib/demoData";

interface TopNavProps {
  stage: InteractionStage;
  onSelectStage: (stage: InteractionStage) => void;
  seedingStage: InteractionStage | null;
  demoReplay: boolean;
  onToggleDemoReplay: () => void;
  onSimulate400: () => void;
  isLoadingBrief: boolean;
}

const STAGES: InteractionStage[] = [1, 5, 20];

export function TopNav({
  stage,
  onSelectStage,
  seedingStage,
  demoReplay,
  onToggleDemoReplay,
  onSimulate400,
  isLoadingBrief,
}: TopNavProps) {
  return (
    <header className="bg-[#0F2942] text-white border-b border-slate-700/60 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Logo + Workspace Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0D9488] flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              DealRoom AI
            </span>
          </div>

          <span className="hidden sm:inline-block h-5 w-px bg-slate-600/80" />

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-600/70 text-xs font-medium text-slate-100">
            <Building2 className="w-3.5 h-3.5 text-[#2DD4BF]" />
            <span>Acme FinTech ($120K ARR)</span>
          </div>
        </div>

        {/* Center: Interaction 1 / 5 / 20 Stepper */}
        <nav
          aria-label="Interaction Stepper"
          className="flex items-center gap-1.5 bg-slate-900/50 p-1 rounded-full border border-slate-700/70"
        >
          {STAGES.map((s) => {
            const isActive = stage === s;
            const isSeeding = seedingStage === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onSelectStage(s)}
                disabled={seedingStage !== null || isLoadingBrief}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                  isActive
                    ? "bg-[#0D9488] text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/70"
                }`}
              >
                {isSeeding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Database className="w-3.5 h-3.5 opacity-80" />
                )}
                <span>{STAGE_META[s].label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: ROI Pill + Demo Replay Toggle + Simulate Groq 400 Error */}
        <div className="flex items-center flex-wrap gap-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-500/40 text-xs font-medium text-teal-200">
            <Zap className="w-3.5 h-3.5 text-[#2DD4BF]" />
            <span>Prep Time: 45 min → 8 sec</span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={demoReplay}
            onClick={onToggleDemoReplay}
            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-600/70 text-xs font-medium text-slate-200 hover:bg-slate-700/80 transition-colors cursor-pointer"
            title="Toggle offline Demo Replay Mode"
          >
            <span
              className={`w-7 h-4 rounded-full relative transition-colors ${
                demoReplay ? "bg-[#0D9488]" : "bg-slate-600"
              }`}
            >
              <span
                className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                  demoReplay ? "left-3.5" : "left-0.5"
                }`}
              />
            </span>
            <span>Demo Replay Mode</span>
          </button>

          <button
            type="button"
            onClick={onSimulate400}
            disabled={isLoadingBrief}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Simulate Groq 400 Error</span>
          </button>
        </div>
      </div>
    </header>
  );
}
