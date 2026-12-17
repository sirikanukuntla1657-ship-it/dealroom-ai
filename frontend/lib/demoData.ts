import { BriefResponse, InteractionStage, RecoveryLogEntry } from "./types";

export const DEFAULT_PROMPT =
  "Prep me for my closing call with Acme FinTech in 5 minutes";

export const STAGE_META: Record<
  InteractionStage,
  { label: string; shortLabel: string; touchpoints: number }
> = {
  1: {
    label: "1. Empty Bank",
    shortLabel: "Empty Bank",
    touchpoints: 0,
  },
  5: {
    label: "5. Discovery (5 Calls)",
    shortLabel: "Discovery (5 Calls)",
    touchpoints: 5,
  },
  20: {
    label: "20. Closing Call (20 Calls)",
    shortLabel: "Closing Call (20 Calls)",
    touchpoints: 20,
  },
};

export const SIMULATED_RECOVERY_LOGS: RecoveryLogEntry[] = [
  {
    timestamp: "14:22:01.104",
    level: "info",
    model: "openai/gpt-oss-120b",
    temperature: 0.6,
    message:
      "[GroqClient] Invoking primary model=openai/gpt-oss-120b temperature=0.6 active_tools=6",
  },
  {
    timestamp: "14:22:01.482",
    level: "error",
    error_code: "HTTP 400 tool_use_failed",
    attempt: 1,
    model: "openai/gpt-oss-120b",
    temperature: 0.6,
    message:
      "[GroqClient] Caught HTTP 400 (tool_use_failed) on attempt 1/3 at temp=0.6. Stepping temperature -0.2 -> 0.4",
  },
  {
    timestamp: "14:22:01.890",
    level: "warn",
    error_code: "HTTP 400 tool_use_failed",
    attempt: 2,
    model: "openai/gpt-oss-120b",
    temperature: 0.4,
    message:
      "[GroqClient] Caught HTTP 400 (tool_use_failed) on attempt 2/3 at temp=0.4. Stepping temperature -0.2 -> 0.2",
  },
  {
    timestamp: "14:22:02.310",
    level: "warn",
    error_code: "HTTP 400 tool_use_failed",
    attempt: 3,
    model: "openai/gpt-oss-120b",
    temperature: 0.2,
    message:
      "[GroqClient] Exhausted 3 retries on openai/gpt-oss-120b. Triggering automatic fallback -> qwen/qwen3-32b",
  },
  {
    timestamp: "14:22:02.795",
    level: "success",
    model: "qwen/qwen3-32b",
    temperature: 0.2,
    message:
      "[GroqClient] Fallback succeeded on model=qwen/qwen3-32b (485ms). Validated DealBrief JSON schema.",
  },
];

export const HEALTHY_LOGS: RecoveryLogEntry[] = [
  {
    timestamp: "14:22:00.012",
    level: "info",
    model: "openai/gpt-oss-120b",
    temperature: 0.6,
    message:
      "[GroqClient] Invoking primary model=openai/gpt-oss-120b temperature=0.6 active_tools=6 (limit < 10)",
  },
  {
    timestamp: "14:22:01.418",
    level: "success",
    model: "openai/gpt-oss-120b",
    temperature: 0.6,
    message:
      "[GroqClient] 200 OK from openai/gpt-oss-120b. Hindsight recall(4-way) + reflect(skepticism=4) merged.",
  },
];

const RAW_GENERIC_RESPONSE = `Here is a general checklist to prepare for your closing call with Acme FinTech:

1. Review the Agenda: Start by confirming the attendees and setting a clear 30-minute agenda.
2. Recap Value Proposition: Summarize the key ROI metrics and product capabilities discussed in earlier calls.
3. Address Pricing & Procurement: Be ready to discuss standard enterprise tier pricing, volume discounts, and contract terms.
4. Confirm Timeline: Ask if there are any remaining stakeholders who need to sign off before the end of the quarter.
5. Next Steps: Agree on a target signature date and schedule a follow-up if needed.`;

export const DEMO_BRIEFS: Record<InteractionStage, BriefResponse> = {
  1: {
    raw_groq_response: RAW_GENERIC_RESPONSE,
    dealroom_brief: {
      summary: `• **Bank Status:** \`deal-acme-fintech\` is empty (0 touchpoints retained).\n• **Missing Context:** No stakeholder preferences, prior objections, or security blockers recorded yet.\n• **Recommended Action:** Run discovery call #1 and retain call notes to initialize Hindsight memory.`,
      contradiction_alert: {
        detected: false,
        old_belief: "",
        new_truth: "",
      },
      evidence_cards: [],
      band_war_room: [
        {
          agent: "@deal-strategist",
          message:
            "Memory bank `deal-acme-fintech` has 0 touchpoints. Treating this as a cold first touch — focus on identifying economic buyer and security gatekeepers.",
        },
      ],
      proposed_action: "",
      requires_approval: false,
    },
    recovery_logs: HEALTHY_LOGS,
    latency_ms: 820,
  },
  5: {
    raw_groq_response: RAW_GENERIC_RESPONSE,
    dealroom_brief: {
      summary: `• **Format Preference (Maya):** Keep prep under 5 Slack bullets — no long-form paragraphs (Touchpoint #3).\n• **Deal State (Calls 1–5):** Discovery complete with VP Ops Maya; technical fit confirmed for $120K ARR.\n• **Watchlist:** Procurement & Finance (VP Finance Raj) joining next; prepare ROI justification ahead of pricing discussion.`,
      contradiction_alert: {
        detected: false,
        old_belief: "",
        new_truth: "",
      },
      evidence_cards: [
        {
          source: "Touchpoint #3 AE Preference Note",
          bank: "deal-acme-fintech",
          tags: ["preference", "maya", "format"],
          snippet:
            "AE Maya prefers ultra-concise Slack-style bullets before calls; hates dense paragraphs.",
        },
        {
          source: "Touchpoint #5 Discovery Recap",
          bank: "deal-acme-fintech",
          tags: ["discovery", "roi", "stakeholder"],
          snippet:
            "VP Ops confirmed technical fit for $120K ARR tier; looping in VP Finance Raj for commercial review.",
        },
      ],
      band_war_room: [
        {
          agent: "@deal-strategist",
          message:
            "Discovery phase complete (5 touchpoints). Maya wants Slack bullets only. @sales-engineer flag any early compliance questions before Raj joins.",
        },
        {
          agent: "@sales-engineer",
          message:
            "No security blockers raised yet in Calls 1–5. Standing by with FinTech compliance pack if Procurement requests it.",
        },
      ],
      proposed_action: "",
      requires_approval: false,
    },
    recovery_logs: HEALTHY_LOGS,
    latency_ms: 1120,
  },
  20: {
    raw_groq_response: RAW_GENERIC_RESPONSE,
    dealroom_brief: {
      summary: `• **Deal & Format:** Acme FinTech ($120K ARR) closing call — formatted in Slack bullets per Maya's preference (Touchpoint #3).\n• **Real Blocker = Security, NOT Pricing:** VP Finance Raj dropped his 20% discount demand after ROI review; **CISO Elena** is the sole blocker pending **SOC2 Type II + EU data residency**.\n• **Winning Playbook Match:** \`FinServe Corp\` closed in 11 days using our **SOC2 Type II Bridge Letter + 30-Day EU Sandbox** offer.\n• **Next Step:** Approve Band AI's drafted package below to unblock Elena before the call.`,
      contradiction_alert: {
        detected: true,
        old_belief: "Call 6: VP Finance Raj demanded a 20% discount.",
        new_truth:
          "Call 17: Discount dropped after ROI; CISO Elena blocked sign-off pending SOC2 Type II + EU residency.",
      },
      evidence_cards: [
        {
          source: "Touchpoint #17 CISO Security Review Email",
          bank: "deal-acme-fintech",
          tags: ["security", "blocker", "ciso"],
          snippet:
            "CISO Elena blocked sign-off pending SOC2 Type II + EU residency.",
        },
        {
          source: "Touchpoint #14 CFO ROI Alignment Call",
          bank: "deal-acme-fintech",
          tags: ["pricing", "resolved", "finance"],
          snippet:
            "VP Finance Raj confirmed 20% discount demand is off the table following Q4 payback model.",
        },
        {
          source: "Playbook #4 FinServe Corp Win/Loss",
          bank: "playbook-win-loss",
          tags: ["win-tactic", "soc2", "eu-residency"],
          snippet:
            "FinServe Corp CISO signed off within 72h after receiving SOC2 Type II bridge letter + 30-day EU sandbox.",
        },
      ],
      band_war_room: [
        {
          agent: "@deal-strategist",
          message:
            "Pricing objection is resolved. @sales-engineer CISO Elena is blocking on SOC2 Type II + EU residency. What won FinServe Corp?",
        },
        {
          agent: "@sales-engineer",
          message:
            "Recalled from playbook-win-loss: Offer the 30-day EU sandbox + SOC2 Type II bridge letter. Ready for AE approval.",
        },
      ],
      proposed_action:
        "Send FinServe Corp SOC2 Bridge Letter + 30-Day EU Sandbox offer to CISO Elena.",
      requires_approval: true,
    },
    recovery_logs: HEALTHY_LOGS,
    latency_ms: 1420,
  },
};
