# DealRoom AI — Collaborative B2B Deal-Intelligence & Objection-Memory War Room

> **Demo GIF Placeholder:** `![DealRoom AI 30s Split-Screen Demo](./docs/demo-split-screen.gif)` *(Replace with your 30-second 1080p split-screen capture showing Raw Groq vs. DealRoom AI across Interaction 1 → 5 → 20)*

**DealRoom AI** is a collaborative B2B sales war room built for Enterprise Account Executives (AEs) and Sales Engineers (SEs) managing \$100K+ ARR deals. Instead of stateless call summaries or naive RAG that retrieve conflicting notes, DealRoom AI pairs **Hindsight Memory** (contradiction resolution + two-bank isolation) with **Band AI** (`@deal-strategist` + `@sales-engineer` in `#acme-deal-war-room`) and a **defensive Groq inference wrapper**.

---

## Business Value & B2B SaaS ROI (\$50/mo+)

- **45 minutes of pre-call CRM archaeology → 8 seconds:** Consolidates 20+ calls, emails, and Slack threads into an executive-ready brief tailored to stakeholder preferences (e.g., Maya's 3-bullet Slack format).
- **Catches silent deal-killers:** Automatically flags late-stage contradictions (e.g., Finance dropping a 20% discount demand while the CISO blocks production sign-off on SOC2 Type II + EU residency).
- **Human-in-the-Loop Governance:** Enforces strict anti-hallucination directives and requires explicit AE sign-off before sending security bridge letters or commercial offers.

---

## System Architecture

```mermaid
flowchart TD
    UI["Next.js Split-Screen UI (Port 3000)"] -->|REST JSON| API["FastAPI Backend (Port 8000)"]
    API --> GROQ["Defensive Groq Wrapper (openai/gpt-oss-120b -> qwen/qwen3-32b)"]
    API --> HS["HindsightService (Deterministic retain / 4-way recall / reflect)"]
    HS --> B1["Bank 1: deal-acme-fintech (20 Touchpoints)"]
    HS --> B2["Bank 2: playbook-win-loss (10 Win/Loss Plays)"]
    API --> BAND["Band Desktop CLI (#acme-deal-war-room)"]
    BAND --> DS["@deal-strategist"]
    BAND --> SE["@sales-engineer"]
```

---

## Hindsight 3-Tier Memory Architecture

DealRoom AI models evolving deal truth using Hindsight's three-tier memory progression across two strictly isolated banks (`deal-acme-fintech` and `playbook-win-loss`):

1. **Facts (World & Experience Facts):** Deterministic `retain()` calls store each touchpoint and closed-won/lost play with mandatory tags (`pricing`, `security`, `champion`, `blocker`, `ciso`, `preference`, `playbook`).
2. **Observations (Consolidated Signals):** 4-way parallel `recall()` combines semantic search, BM25 keyword matching (`SOC2 Type II`, `LegacyCRM`), 2-hop entity links (`Raj -> VP Finance -> 20% discount`), and temporal recency.
3. **Mental Models (Skeptical Reflection):** `reflect(skepticism=4)` synthesizes what used to be true vs. what is true now under strict Directives (*"Never invent pricing, discounts, or SOC2 compliance status. Explicitly flag contradictions between older and newer touchpoints."*), backed by verifiable `based_on` evidence cards.

---

## 3-Command Quickstart

```bash
# 1. Configure environment keys (backend/.env) and start the FastAPI backend
cd backend && python -m pip install -r requirements.txt && python -m uvicorn main:app --reload --port 8000

# 2. In a second terminal, install and start the Next.js frontend
cd frontend && npm install && npm run dev -- -p 3000

# 3. Open http://localhost:3000 and step through Interaction 1 -> 5 -> 20 (or toggle Demo Replay Mode)
```

---

## Current Limits

- **Single-Deal Hackathon Scope:** Hardcoded to the 20-touchpoint `Acme FinTech ($120K ARR)` deal and 10-play `playbook-win-loss` dataset; no multi-tenant workspace switcher or login flow.
- **Deterministic Seeding:** Uses `/api/seed` (`stage: 1 | 5 | 20`) instead of live Salesforce, HubSpot, or Zoom OAuth webhooks.
- **Local Band Desktop Dependency:** Live `#acme-deal-war-room` posting uses the local `band` CLI (`jamd`) and degrades gracefully with a warning if Band Desktop is closed or unavailable.
- **Offline Demo Replay:** Cached responses in `backend/data/demo_replay_cache.json` ensure offline stage reliability when `DEMO_REPLAY=true` or the UI Demo Replay toggle is enabled.
