"use client";

import React from "react";
import { Loader2, Sparkles } from "lucide-react";

interface PromptBarProps {
  prompt: string;
  onChangePrompt: (value: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

export function PromptBar({
  prompt,
  onChangePrompt,
  onGenerate,
  isLoading,
}: PromptBarProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading && prompt.trim()) {
      onGenerate();
    }
  };

  return (
    <section className="bg-white border-b border-[#E2E8F0]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="flex-1 relative">
            <input
              type="text"
              value={prompt}
              onChange={(e) => onChangePrompt(e.target.value)}
              placeholder="Ask DealRoom AI to prep your next call..."
              aria-label="Deal brief prompt"
              className="w-full px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-transparent transition-shadow"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Brief...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Deal Brief</span>
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
