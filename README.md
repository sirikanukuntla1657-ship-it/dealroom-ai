# DealRoom AI

DealRoom AI is a B2B sales deal-intelligence war room for $100K+ ARR enterprise deals. It compares a stateless Groq LLM side-by-side against a stateful pipeline backed by Hindsight Memory, Groq fallback recovery, and Band AI agent handoffs.

## Architecture

```mermaid
flowchart TD
    UI["Next.js Split-Screen UI (Port 3000)"] -->|REST JSON| API["FastAPI Backend (Port 8000)"]
    API --> GROQ["Groq Wrapper (openai/gpt-oss-120b -> qwen/qwen3-32b)"]
    API --> HS["HindsightService (retain / 4-way recall / reflect)"]
    HS --> B1["Bank 1: deal-acme-fintech (20 Touchpoints)"]
    HS --> B2["Bank 2: playbook-win-loss (10 Win/Loss Plays)"]
    API --> BAND["Band Desktop CLI (#acme-deal-war-room)"]
    BAND --> DS["@deal-strategist"]
    BAND --> SE["@sales-engineer"]
```

## Hindsight 3-Tier Memory

DealRoom AI isolates customer deal history (`deal-acme-fintech`) from historical win/loss tactics (`playbook-win-loss`):

1. **Facts:** `POST /api/seed` and `POST /api/approve` call `retain()` deterministically in Python with required tags (`pricing`, `security`, `champion`, `blocker`, `ciso`, `preference`, `playbook`).
2. **Observations:** `parallel_recall_both_banks()` runs tag-scoped `recall()` queries combining semantic, keyword, entity, and temporal signals.
3. **Mental Models:** `reflect(skepticism=4)` surfaces late-stage contradictions (such as Finance dropping a 20% discount request while the CISO blocks sign-off on SOC2 Type II and EU residency) with `based_on` evidence cards.

## Quickstart

```bash
# 1. Start the FastAPI backend (port 8000)
cd backend && python -m pip install -r requirements.txt && python -m uvicorn main:app --reload --port 8000

# 2. In a second terminal, start the Next.js frontend (port 3000)
cd frontend && npm install && npm run dev -- -p 3000

# 3. Open http://localhost:3000 and step through Interaction 1 -> 5 -> 20
```

## Current Limits

- Hardcoded to the 20-touchpoint `Acme FinTech ($120K ARR)` deal and 10-play `playbook-win-loss` dataset; no auth or multi-tenant workspace switching.
- Uses deterministic `/api/seed` (`stage: 1 | 5 | 20`) instead of live CRM or Zoom OAuth webhooks.
- Live Band Desktop posting requires local `band` CLI (`jamd`) and `#acme-deal-war-room`; if Band Desktop is closed or errors, the backend logs a warning and returns the structured JSON brief.
- `DEMO_REPLAY=true` (or the UI Demo Replay toggle) serves cached stage responses from `backend/data/demo_replay_cache.json`.
