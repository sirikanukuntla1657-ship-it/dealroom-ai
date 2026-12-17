# Product Requirements Document (PRD): DealRoom AI

## 1. Product Overview
**DealRoom AI** is a collaborative B2B sales deal-intelligence and objection-memory war room built for Account Executives (AEs) managing $100K+ enterprise deals. Unlike stateless call-summarizer bots or basic RAG wrappers that retrieve conflicting notes across long sales cycles, DealRoom AI uses **Hindsight Memory** to track evolving truths and contradictions, and **Band AI** to coordinate specialized agents before every buyer call.

* **Target Audience:** B2B Enterprise Account Executives (AEs) and Sales Engineers (SEs).
* **Business Value:** Cuts 45 minutes of pre-call CRM archaeology down to 8 seconds and catches hidden deal-killers (e.g., SOC2 blockers), justifying a **$50/month+ B2B SaaS** price tag.
* **Hackathon Alignment (HackwithHyderabad 4.0):**
  * Innovation (30%): Contradiction resolution + Multi-agent War Room + Human-in-the-Loop governance.
  * Use of Hindsight Memory (25%): Two isolated memory banks, 4-way parallel `recall()`, `retainTags`, and skeptical `reflect()` with Directives.
  * Technical Implementation (20%): Defensive Groq inference wrapper with HTTP 400 retry and `qwen/qwen3-32b` fallback.
  * User Experience (15%): Split-screen comparison (Stateless LLM vs. DealRoom AI) with Interaction 1 -> 5 -> 20 progression.
  * Real-World Impact (10%): Realistic 20-touchpoint enterprise deal (`Acme FinTech - $120K ARR`).

## 2. Core Features
1. **Split-Screen Comparison Mode:**
   * **Left Panel:** Raw, stateless Groq LLM answering the AE's prompt with no memory.
   * **Right Panel:** DealRoom AI powered by Hindsight Memory and Band AI.
2. **Interaction 1 -> 5 -> 20 Progression Stepper:**
   * Buttons to seed and step through **Interaction 1** (empty memory), **Interaction 5** (discovery preferences & budget), and **Interaction 20** (procurement discount demand contradicted by a late-stage CISO SOC2 blocker).
3. **Contradiction & Evolution Tracking:**
   * Automatically flags when a newer fact overrides an older one (e.g., Call 6: "20% discount demanded" vs. Call 17: "Discount dropped; SOC2 Type II + EU residency is now the real blocker").
   * Displays a high-visibility **Contradiction Alert** badge and verifiable `based_on` evidence cards.
4. **Band AI Multi-Agent War Room (`#acme-deal-war-room`):**
   * `@deal-strategist`: Focuses on deal politics, pricing, and executive alignment.
   * `@sales-engineer`: Focuses on security, compliance (SOC2), and pulling winning plays from closed-won history.
   * Agents collaborate via `@mentions` in Band Desktop and mirror their recommendations in the UI.
5. **Human-in-the-Loop Governance:**
   * Enforces strict Hindsight Directives (never invent pricing or SOC2 status).
   * Requires explicit **Human AE Sign-Off** (Approve / Reject button) before sending any counter-offer or security bridge letter.
6. **Live Tool-Call Recovery Log & Demo Replay:**
   * Visible log panel demonstrating live recovery from a simulated Groq HTTP 400 `tool_use_failed` error.
   * Local `--demo-replay` toggle serving cached API responses in case of stage Wi-Fi failure.

## 3. Out of Scope (Strict 24-Hour Scope Lock)
* No user authentication, login screens, or multi-tenant workspace switching (hardcode `Acme FinTech ($120K ARR)`).
* No live CRM (Salesforce/HubSpot) or Zoom OAuth webhooks (use the deterministic "Load Touchpoints" buttons).
* No complex animated 3D/node graph visualizations (render `based_on` evidence as clean cards).

## 4. 3-Minute Demo Flow
1. **0:00–0:25 (Hook):** 5 minutes before a $120K closing call; stateless AI misses a buried CISO blocker.
2. **0:25–0:55 (Interaction 1):** Both Left (Raw Groq) and Right (DealRoom AI) give generic discovery tips.
3. **0:55–1:30 (Interaction 5):** Load 5 touchpoints. Right cites Maya's Slack bullet preference, Q1 LegacyCRM deadline, and $120K budget.
4. **1:30–2:20 (Interaction 20):** Load 20 touchpoints. Contradiction Alert triggers (SOC2 > Pricing). `@deal-strategist` `@mentions` `@sales-engineer` in Band, who pulls FinServe Corp's winning "30-day sandbox + SOC2 bridge letter" tactic for Human AE approval.
5. **2:20–3:00 (Recovery & ROI):** Trigger simulated Groq 400 error recovery log + show ROI metric (45 min -> 8 sec).