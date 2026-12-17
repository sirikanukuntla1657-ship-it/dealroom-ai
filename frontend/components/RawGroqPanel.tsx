"use client";

import React from "react";
import { Bot, Cpu, Info } from "lucide-react";

interface RawGroqPanelProps {
  response: string | null;
  isLoading: boolean;
}

export function RawGroqPanel({ response, isLoading }: RawGroqPanelProps) {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-slate-50/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center">
            <Bot className="w-4 h-4 text-[#64748B]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              Raw Stateless Groq LLM
            </h2>
            <p className="text-xs text-[#64748B]">
              Direct inference without Hindsight or Band AI
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200/80 text-[#64748B] text-xs font-semibold">
          <Cpu className="w-3 h-3" />
          Stateless LLM (No Memory)
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col gap-5">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-full" />
            <div className="h-4 bg-slate-200 rounded w-5/6" />
            <div className="h-4 bg-slate-200 rounded w-2/3" />
          </div>
        ) : response ? (
          <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line font-normal">
            {response}
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-slate-400">
            Click <span className="font-semibold text-slate-600">Generate Deal Brief</span> to compare Raw Stateless Groq against DealRoom AI.
          </div>
        )}

        {/* Contrast Callout */}
        <div className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-[#64748B]">
          <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-700">Blind Spots:</strong> Misses
            Maya&apos;s Slack-bullet preference (Touchpoint #3), assumes pricing
            is still the main objection, and has no awareness of CISO
            Elena&apos;s SOC2 Type II + EU residency blocker.
          </span>
        </div>
      </div>
    </div>
  );
}
