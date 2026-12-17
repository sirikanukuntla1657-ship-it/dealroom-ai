# UI & UX Design Specification: DealRoom AI

## 1. Visual Identity & Aesthetic
* **Theme:** Clean, high-trust Enterprise B2B SaaS War Room (inspired by modern revenue intelligence tools).
* **Color Palette:**
  * Primary Header / Sidebar: Deep Navy (`#0F2942`)
  * Accent / DealRoom AI Highlights: Teal (`#0D9488`)
  * Background: Crisp Slate Gray (`#F8FAFC`) with white cards (`#FFFFFF`) and subtle borders (`#E2E8F0`).
  * Contradiction Alert: Crimson/Amber (`#DC2626` border, `#FEF2F2` background).
  * Raw Stateless LLM Panel: Muted Gray (`#64748B`) to visually contrast against DealRoom AI's rich intelligence.

## 2. Page Layout (Single-Page Dashboard)

### Top Navigation Bar
* **Left:** Logo & Title: **DealRoom AI** | Workspace Badge: `Acme FinTech ($120K ARR)`.
* **Center:** **Interaction Stepper** (3 prominent pill buttons):
  * `[ 1. Empty Bank ]` -> `[ 5. Discovery (5 Calls) ]` -> `[ 20. Closing Call (20 Calls) ]`
* **Right:**
  * ROI Metric Pill: `Prep Time: 45 min -> 8 sec`
  * Toggle Switch: `Demo Replay Mode` (for offline safety)
  * Button: `Simulate Groq 400 Error` (for the 2:20 demo beat)

### Prompt Bar (Full Width below Nav)
* Pre-filled input: `"Prep me for my closing call with Acme FinTech in 5 minutes"`
* Primary Teal CTA Button: **Generate Deal Brief**

### Main Split-Screen Area (2 Equal Columns)

#### Left Column: Raw Stateless Groq LLM
* Header: `Stateless LLM (No Memory)` with a muted gray badge.
* Content: Plain text response from Groq without Hindsight. Shows generic sales advice that misses Maya's preferences and Elena's SOC2 blocker.

#### Right Column: DealRoom AI (Hindsight + Band AI)
* Header: `DealRoom AI (Hindsight Memory + Band War Room)` with a Teal badge and latency indicator (e.g., `1.4s`).
* **Section A: Contradiction Alert Banner** (Visible at Interaction 20)
  * Red/Amber alert box: **"CONTRADICTION RESOLVED: Pricing -> Security"**
  * Shows strikethrough old belief (`Call 6: 20% discount demanded`) -> bold new truth (`Call 17: Discount dropped; SOC2 Type II + EU residency is the real blocker`).
* **Section B: Personalized Deal Brief**
  * Formatted in concise Slack-style bullets (respecting Maya's preference from Touchpoint #3).
* **Section C: Band AI Multi-Agent War Room (`#acme-deal-war-room`)**
  * Chat-style thread showing:
    * `@deal-strategist` tagging `@sales-engineer`.
    * `@sales-engineer` citing the `FinServe Corp` winning tactic from `playbook-win-loss`.
  * **Human-in-the-Loop Governance Box:**
    * Proposed Action: *"Send FinServe Corp SOC2 Bridge Letter + 30-Day EU Sandbox offer to CISO Elena."*
    * Buttons: `[ Approve & Send ]` (Green) and `[ Reject ]` (Outline Red). Clicking Approve displays a green "Approved & Retained in Hindsight" confirmation.
* **Section D: Verifiable `based_on` Evidence Cards**
  * Grid of 2–3 clean cards showing the exact touchpoint title, bank name (`deal-acme-fintech` or `playbook-win-loss`), colored tags (`security`, `blocker`, `ciso`), and exact quote.

### Bottom Collapsible Drawer: Live Tool-Call Recovery Log
* Terminal-style dark box (`#0F172A`) showing real-time Groq API health, temperature-stepping retries (`0.6 -> 0.4 -> 0.2`), and `qwen/qwen3-32b` fallback events.