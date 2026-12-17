"use client";

import React from "react";
import { ChevronDown, ChevronUp, Terminal } from "lucide-react";
import { RecoveryLogEntry } from "@/lib/types";

interface RecoveryLogDrawerProps {
  logs: RecoveryLogEntry[] | string[];
  isOpen: boolean;
  onToggle: () => void;
}

function normalizeLog(entry: RecoveryLogEntry | string): Required<Pick<RecoveryLogEntry, "timestamp" | "level" | "message">> {
  if (typeof entry === "string") {
    const lower = entry.toLowerCase();
    const level: RecoveryLogEntry["level"] = lower.includes("400") || lower.includes("error")
      ? "error"
      : lower.includes("fallback") || lower.includes("retry")
      ? "warn"
      : lower.includes("success") || lower.includes("200")
      ? "success"
      : "info";
    return {
      timestamp: new Date().toTimeString().slice(0, 8),
      level,
      message: entry,
    };
  }

  const message = entry.message ?? entry.detail ?? "";
  let level = entry.level;
  if (!level) {
    if (entry.error_code === 400 || entry.error_code === "400") {
      level = "error";
    } else if (entry.status === "retrying" || entry.status === "fallback_triggered") {
      level = "warn";
    } else if (entry.status === "recovered" || entry.status === "fallback_succeeded" || entry.error_code === 200) {
      level = "success";
    } else {
      level = "info";
    }
  }

  return {
    timestamp: entry.timestamp,
    level,
    message,
  };
}

function getLevelColor(level?: RecoveryLogEntry["level"]) {
  switch (level) {
    case "error":
      return "text-red-400";
    case "warn":
      return "text-amber-300";
    case "success":
      return "text-emerald-400";
    default:
      return "text-slate-300";
  }
}

export function RecoveryLogDrawer({
  logs,
  isOpen,
  onToggle,
}: RecoveryLogDrawerProps) {
  const normalized = logs.map(normalizeLog);
  const hasFallback = normalized.some(
    (l) =>
      l.level === "error" ||
      l.message.includes("400") ||
      l.message.includes("qwen/qwen3-32b")
  );

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 bg-[#0F172A] text-slate-100 border-t border-slate-700 shadow-2xl">
      {/* Drawer Header Bar */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between text-left hover:bg-slate-800/60 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-200">
            <Terminal className="w-4 h-4 text-[#2DD4BF]" />
            <span>Live Tool-Call Recovery Log</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-mono font-medium ${
              hasFallback
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                hasFallback ? "bg-amber-400 animate-pulse" : "bg-emerald-400"
              }`}
            />
            {hasFallback
              ? "HTTP 400 Recovered → qwen/qwen3-32b"
              : "Groq Healthy (openai/gpt-oss-120b)"}
          </span>

          <span className="text-[11px] font-mono text-slate-400">
            ({normalized.length} events)
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
          <span>{isOpen ? "Collapse" : "Expand"}</span>
          {isOpen ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronUp className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Collapsible Terminal Body */}
      {isOpen && (
        <div className="border-t border-slate-800 bg-[#0B1120]">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 max-h-56 overflow-y-auto font-mono text-xs space-y-1.5">
            {normalized.length === 0 ? (
              <div className="text-slate-500 italic">
                No Groq API events recorded yet. Click &ldquo;Generate Deal
                Brief&rdquo; or &ldquo;Simulate Groq 400 Error&rdquo;.
              </div>
            ) : (
              normalized.map((log, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 leading-relaxed"
                >
                  <span className="text-slate-500 shrink-0">
                    [{log.timestamp}]
                  </span>
                  <span className={getLevelColor(log.level)}>
                    {log.message}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
