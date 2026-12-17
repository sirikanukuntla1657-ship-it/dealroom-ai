"use client";

import React, { useState } from "react";
import { AlertCircle } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { PromptBar } from "@/components/PromptBar";
import { RawGroqPanel } from "@/components/RawGroqPanel";
import { DealRoomPanel } from "@/components/DealRoomPanel";
import { RecoveryLogDrawer } from "@/components/RecoveryLogDrawer";
import { generateBrief, seedStage, submitApproval } from "@/lib/api";
import { BriefResponse, InteractionStage } from "@/lib/types";

const DEFAULT_PROMPT = "Prep me for Acme FinTech";

export default function DealRoomDashboard() {
  const [stage, setStage] = useState<InteractionStage>(20);
  const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
  const [demoReplay, setDemoReplay] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [seedingStage, setSeedingStage] = useState<InteractionStage | null>(
    null
  );
  const [isLoadingBrief, setIsLoadingBrief] = useState<boolean>(false);
  const [briefData, setBriefData] = useState<BriefResponse | null>(null);
  const [approvalStatus, setApprovalStatus] = useState<
    "idle" | "submitting" | "approved" | "rejected"
  >("idle");
  const [isLogOpen, setIsLogOpen] = useState<boolean>(false);

  const runBrief = async (
    targetStage: InteractionStage,
    simulate400: boolean,
    replayOverride?: boolean
  ) => {
    const useReplay = replayOverride ?? demoReplay;
    setIsLoadingBrief(true);
    setApprovalStatus("idle");
    setApiError(null);

    try {
      const data = await generateBrief({
        prompt,
        stage: targetStage,
        simulate400,
        demoReplay: useReplay,
      });
      setBriefData(data);
      if (simulate400) {
        setIsLogOpen(true);
      }
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Failed to reach backend API."
      );
    } finally {
      setIsLoadingBrief(false);
    }
  };

  const handleSelectStage = async (newStage: InteractionStage) => {
    setStage(newStage);
    setSeedingStage(newStage);
    setApprovalStatus("idle");
    setApiError(null);

    try {
      await seedStage(newStage);
      setSeedingStage(null);
      await runBrief(newStage, false);
    } catch (err) {
      setSeedingStage(null);
      setApiError(
        err instanceof Error ? err.message : "Failed to seed stage."
      );
    }
  };

  const handleGenerate = () => {
    void runBrief(stage, false);
  };

  const handleSimulate400 = () => {
    void runBrief(stage, true);
  };

  const handleApproval = async (action: "approved" | "rejected") => {
    setApprovalStatus("submitting");
    setApiError(null);
    try {
      await submitApproval({
        action,
        note:
          action === "approved"
            ? "Approved sending FinServe Corp SOC2 Bridge Letter + 30-Day EU Sandbox offer to CISO Elena."
            : "Rejected proposed outreach to CISO Elena.",
      });
      setApprovalStatus(action);
    } catch (err) {
      setApprovalStatus("idle");
      setApiError(
        err instanceof Error ? err.message : "Failed to record approval."
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] pb-16">
      <TopNav
        stage={stage}
        onSelectStage={handleSelectStage}
        seedingStage={seedingStage}
        demoReplay={demoReplay}
        onToggleDemoReplay={() => {
          setDemoReplay((prev) => !prev);
        }}
        onSimulate400={handleSimulate400}
        isLoadingBrief={isLoadingBrief}
      />

      <PromptBar
        prompt={prompt}
        onChangePrompt={setPrompt}
        onGenerate={handleGenerate}
        isLoading={isLoadingBrief}
      />

      {apiError && (
        <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 pt-3">
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{apiError}</span>
          </div>
        </div>
      )}

      {/* Main Split-Screen Area (2 Equal Columns) */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <RawGroqPanel
            response={briefData?.raw_groq_response ?? null}
            isLoading={isLoadingBrief}
          />
          <DealRoomPanel
            brief={briefData?.dealroom_brief ?? null}
            latencyMs={briefData?.latency_ms ?? null}
            isLoading={isLoadingBrief}
            approvalStatus={approvalStatus}
            onApprove={() => handleApproval("approved")}
            onReject={() => handleApproval("rejected")}
          />
        </div>
      </main>

      <RecoveryLogDrawer
        logs={briefData?.recovery_logs ?? []}
        isOpen={isLogOpen}
        onToggle={() => setIsLogOpen((prev) => !prev)}
      />
    </div>
  );
}
