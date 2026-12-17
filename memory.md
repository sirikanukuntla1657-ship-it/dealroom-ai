# Hindsight Memory Design & 20-Touchpoint Dataset

## 1. Memory Architecture
DealRoom AI uses **Hindsight Cloud** (PostgreSQL + pgvector) with four logical networks: World Facts, Experience Facts, Consolidated Observations, and Mental Models.

### Two-Bank Isolation (`recallFrom`)
1. **`deal-acme-fintech`**: Stores all 20 touchpoints (calls, emails, Slack notes) for the active $120K ARR deal with Acme FinTech.
2. **`playbook-win-loss`**: Stores 10 closed-won and closed-lost historical tactics from past enterprise deals.
* **Benefit:** Agents query both banks in parallel without cross-contaminating customer data.

### Operations Configuration
* **`retain()` + `retainTags`:** Attach tags like `["pricing", "security", "champion", "blocker", "ciso"]` so `@sales-engineer` filters strictly for `security` facts while `@deal-strategist` pulls `pricing` and `champion` facts.
* **4-Way Parallel `recall()`:** Combines Semantic search, Keyword (BM25 for exact names/SKUs like "SOC2 Type II" or "LegacyCRM"), 2-hop Entity Graph (`Raj -> VP Finance -> 20% discount`), and Temporal search bounded by `max_tokens`.
* **Skeptical `reflect()` & Directives:**
  * `skepticism = 4`
  * **Directive 1:** *"Never invent pricing, discount approvals, or SOC2 compliance status."*
  * **Directive 2:** *"Flag contradictions explicitly by comparing what used to be true vs. what is true now, citing verifiable `based_on` traces."*

## 2. Flagship Dataset: `deal-acme-fintech` ($120K ARR)
Store this dataset in `backend/data/acme_touchpoints.json`.

### Stage 1: Calls 1–5 (Discovery & Preferences)
* **Touchpoint 1 (Call):** Intro with Maya (VP Ops). Currently on LegacyCRM; migration deadline is Q1.
* **Touchpoint 2 (Email):** Maya confirms $120K annual budget is pre-approved for Q1.
* **Touchpoint 3 (Slack/Note):** Maya explicitly states she hates long emails and prefers concise 3-bullet Slack summaries.
* **Touchpoint 4 (Call):** Technical discovery with Maya's ops team; need API sync with billing.
* **Touchpoint 5 (Email):** Maya confirms she is the internal champion and will introduce Finance next week.
* *What Hindsight learns:* Personalizes Interaction 5 brief into concise bullets, citing Q1 deadline and $120K budget.

### Stage 2: Calls 6–12 (Procurement & Pricing Pressure)
* **Touchpoint 6 (Call):** Raj (VP Finance) joins. Demands a **20% discount** to sign in Q1. `tags: ["pricing", "blocker"]`
* **Touchpoint 7 (Email):** Competitor "SalesFlow" offers Acme a 6-month free pilot. `tags: ["pricing", "competitor"]`
* **Touchpoint 8 (Call):** AE presents ROI calculator showing 45-min-to-8-sec prep savings.
* **Touchpoint 9 (Note):** Maya warns Raj is tough on margins but cares about payback period.
* **Touchpoint 10 (Email):** Raj asks for a breakdown of Year-1 vs. Year-2 ROI.
* **Touchpoint 11 (Call):** Procurement reviews redlines on standard MSA.
* **Touchpoint 12 (Email):** Raj acknowledges ROI model looks solid; scheduling security review.

### Stage 3: Calls 13–20 (Contradiction & CISO Blocker)
* **Touchpoint 13 (Call):** Security questionnaire sent to CISO Elena. `tags: ["security", "ciso"]`
* **Touchpoint 14 (Email):** Elena asks about EU data residency for Acme's London office.
* **Touchpoint 15 (Call):** Maya says Finance is happy with full $120K pricing now.
* **Touchpoint 16 (Note):** Competitor SalesFlow failed Acme's API latency test.
* **Touchpoint 17 (Email - CRITICAL CONTRADICTION):**
```json
{
  "bank_id": "deal-acme-fintech",
  "timestamp": "2026-12-10T15:30:00Z",
  "tags": ["security", "blocker", "ciso"],
  "context": "Touchpoint #17 CISO Security Review Email",
  "content": "VP Finance Raj dropped the 20% discount demand after the ROI breakdown, but CISO Elena blocked sign-off pending SOC2 Type II + EU residency."
}
```
* **Touchpoint 18 (Call):** Elena states she cannot approve production data without a SOC2 Type II report or formal bridge letter.
* **Touchpoint 19 (Email):** Maya warns Q1 go-live is at risk unless Elena's security blocker is resolved on tomorrow's closing call.
* **Touchpoint 20 (Pre-Call Note):** Closing call scheduled in 5 minutes with Maya, Raj, and Elena.

## 3. Closed-Won/Lost Dataset: `playbook-win-loss`
Store 10 realistic snippets in `backend/data/playbook_snippets.json`, including:
1. **FinServe Corp (Closed-Won, $140K ARR):** *"CISO blocked deal over pending SOC2 Type II audit and EU residency. Sales Engineer won the deal by offering a **30-day isolated EU sandbox + formal SOC2 Type II bridge letter** signed by our VP Security."* `tags: ["security", "playbook", "won"]`
2. **GlobalPay (Closed-Won, $110K ARR):** *"VP Finance demanded 20% off; held firm on price by offering Net-60 payment terms instead of discounting."* `tags: ["pricing", "playbook", "won"]`
3. **NexaBank (Closed-Lost, $95K ARR):** *"Lost because AE hallucinated SOC2 Type II completion date without SE verification."* `tags: ["security", "playbook", "lost"]`
*(Generate 7 additional realistic B2B enterprise win/loss snippets for pricing, procurement, and security objections.)*