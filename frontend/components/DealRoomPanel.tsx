"use client";

import React from "react";
import {
  AlertOctagon,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileCheck2,
  Hash,
  Loader2,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { DealRoomBrief } from "@/lib/types";

interface DealRoomPanelProps {
  brief: DealRoomBrief | null;
  latencyMs: number | null;
  isLoading: boolean;
  approvalStatus: "idle" | "submitting" | "approved" | "rejected";
  onApprove: () => void;
  onReject: () => void;
}

function renderFormattedText(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-[#0F2942] font-mono text-xs border border-slate-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function getTagStyle(tag: string) {
  const lower = tag.toLowerCase();
  if (lower.includes("blocker") || lower.includes("security") || lower.includes("ciso")) {
    return "bg-red-50 text-red-700 border-red-200";
  }
  if (lower.includes("win") || lower.includes("resolved") || lower.includes("soc2")) {
    return "bg-teal-50 text-teal-700 border-teal-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export function DealRoomPanel({
  brief,
  latencyMs,
  isLoading,
  approvalStatus,
  onApprove,
  onReject,
}: DealRoomPanelProps) {
  const bullets = brief?.summary
    ? brief.summary
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="bg-white rounded-xl border-2 border-[#0D9488]/30 shadow-sm flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-gradient-to-r from-teal-50/70 to-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#0D9488] flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#0F2942]">
              DealRoom AI (Hindsight Memory + Band War Room)
            </h2>
            <p className="text-xs text-slate-500">
              4-way Hindsight recall + Band AI multi-agent synthesis
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#0D9488] text-xs font-semibold">
            Memory Active
          </span>
          {latencyMs !== null && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-mono font-medium">
              <Clock className="w-3 h-3 text-[#0D9488]" />
              {(latencyMs / 1000).toFixed(1)}s
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-5 flex-1">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-16 bg-red-50/60 border border-red-100 rounded-lg" />
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 rounded w-5/6" />
              <div className="h-4 bg-slate-200 rounded w-full" />
              <div className="h-4 bg-slate-200 rounded w-4/5" />
            </div>
            <div className="h-28 bg-slate-100 rounded-lg" />
          </div>
        ) : !brief ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Select an interaction stage and click{" "}
            <span className="font-semibold text-[#0D9488]">
              Generate Deal Brief
            </span>{" "}
            to inspect Hindsight memory &amp; Band AI war room intelligence.
          </div>
        ) : (
          <>
            {/* Section A: Contradiction Alert Banner */}
            {brief.contradiction_alert?.detected && (
              <div
                role="alert"
                className="rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 shadow-sm ring-2 ring-red-100"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#DC2626] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    <AlertOctagon className="w-5 h-5 text-white" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#DC2626] text-white text-[11px] font-extrabold uppercase tracking-wider">
                        Contradiction Resolved
                      </span>
                      <span className="text-sm font-bold text-[#991B1B]">
                        Pricing → Security
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm space-y-1.5">
                      <p className="text-slate-500 line-through">
                        {brief.contradiction_alert.old_belief}
                      </p>
                      <p className="text-slate-950 font-bold flex items-start gap-1.5">
                        <ArrowRight className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                        <span>{brief.contradiction_alert.new_truth}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Section B: Personalized Deal Brief (Slack-style bullets) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-[#0D9488]" />
                  Personalized Deal Brief (Slack Format)
                </h3>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2">
                {bullets.map((line, i) => {
                  const cleanLine = line.replace(/^[•\-*]\s*/, "");
                  return (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] mt-2 shrink-0" />
                      <span>{renderFormattedText(cleanLine)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section C: Band AI Multi-Agent War Room */}
            {brief.band_war_room && brief.band_war_room.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#0D9488]" />
                    Band AI War Room
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-xs">
                    <Hash className="w-3 h-3" />
                    acme-deal-war-room
                  </span>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-white divide-y divide-slate-100">
                  {brief.band_war_room.map((msg, idx) => {
                    const isStrategist = msg.agent.includes("strategist");
                    return (
                      <div key={idx} className="p-3.5 flex items-start gap-3">
                        <div
                          className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                            isStrategist
                              ? "bg-[#0F2942] text-white"
                              : "bg-[#0D9488] text-white"
                          }`}
                        >
                          {isStrategist ? "DS" : "SE"}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#0F2942] font-mono">
                              {msg.agent}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Band AI Agent
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 leading-snug">
                            {msg.message}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {/* Human-in-the-Loop Governance Box */}
                  {brief.requires_approval && brief.proposed_action && (
                    <div className="p-4 bg-slate-50/90 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <ShieldAlert className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                            Human AE Governance — Proposed Action
                          </span>
                          <p className="text-sm font-medium text-slate-800">
                            &ldquo;{brief.proposed_action}&rdquo;
                          </p>
                        </div>
                      </div>

                      {approvalStatus === "approved" ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Approved &amp; Retained in Hindsight</span>
                        </div>
                      ) : approvalStatus === "rejected" ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                          <XCircle className="w-4 h-4 text-red-600" />
                          <span>Rejected &amp; Retained in Hindsight</span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={onApprove}
                            disabled={approvalStatus === "submitting"}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {approvalStatus === "submitting" ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>Approve &amp; Send</span>
                          </button>

                          <button
                            type="button"
                            onClick={onReject}
                            disabled={approvalStatus === "submitting"}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-red-300 text-red-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Section D: Verifiable based_on Evidence Cards */}
            {brief.evidence_cards && brief.evidence_cards.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#0D9488]" />
                  Verifiable{" "}
                  <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded text-slate-700 lowercase">
                    based_on
                  </code>{" "}
                  Evidence Cards
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {brief.evidence_cards.map((card, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col justify-between gap-2.5 hover:border-[#0D9488]/50 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <div className="text-xs font-bold text-[#0F2942] leading-snug">
                          {card.source}
                        </div>
                        <div className="inline-flex items-center px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 font-mono text-[11px]">
                          {card.bank}
                        </div>
                        <p className="text-xs text-slate-600 italic leading-relaxed pt-1">
                          &ldquo;{card.snippet}&rdquo;
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {card.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getTagStyle(
                              tag
                            )}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
