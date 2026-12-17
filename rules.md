# Antigravity AI Agent Rules for DealRoom AI

Follow these strict rules for every file you create or edit in this repository. Do not deviate from them.

## 1. Memory & Hindsight Integrity Rules
* **Deterministic Retention ONLY:** NEVER rely on an LLM tool-call to execute `client.retain()`. Always call `client.retain()` deterministically in Python FastAPI routes (`/api/seed`, `/api/approve`).
* **Strict Two-Bank Isolation:** Keep prospect interactions strictly in `deal-acme-fintech` and closed-won/lost tactics strictly in `playbook-win-loss`. Never mix them into a single bank.
* **Mandatory Tags:** Every `retain()` call MUST include relevant `tags` from `["pricing", "security", "champion", "blocker", "ciso", "preference", "playbook"]`.
* **Skeptical Reflection:** Always configure `reflect()` with `skepticism=4` and explicit Directives: *"Never invent pricing, discounts, or SOC2 compliance status. Explicitly flag contradictions between older and newer touchpoints."*

## 2. Groq Reliability Rules
* **Primary & Fallback Models:** Always use `openai/gpt-oss-120b` as primary and `qwen/qwen3-32b` as fallback.
* **HTTP 400 Retry Wrapper:** Every Groq API call must be wrapped in a `try/except` that catches HTTP 400 (`tool_use_failed`), steps temperature down by `0.2` across 3 retries, logs each recovery step, and falls back to `qwen/qwen3-32b`.
* **Tool Limit:** Keep active tools strictly under 10 (never approach Groq's 128-tool limit).

## 3. Scope & Data Rules
* **No Toy Data:** Never use "Alice/Bob" or generic placeholder text. Always use the realistic `Acme FinTech ($120K ARR)` dataset (Maya - VP Ops, Raj - VP Finance, Elena - CISO) and `FinServe Corp` playbook data from `memory.md`.
* **Zero Bloat:** Do NOT build login pages, user registration, databases like MongoDB/Prisma, or live Salesforce/Zoom OAuth integrations.
* **Demo Replay Mode:** Always maintain a working `backend/data/demo_replay_cache.json` so that toggling `DEMO_REPLAY=true` (or clicking the Demo Replay toggle in the UI) makes the entire app work 100% offline/cached.

## 4. Beginner-Friendly Code & Execution Rules
* Keep folder structure clean and flat: `/backend` (FastAPI) and `/frontend` (Next.js).
* Include clear `README.md` commands and a single-command startup note for both backend and frontend.
* Never leave `TODO` placeholders in critical paths—write complete, runnable code.
* Ensure CORS is enabled on FastAPI (`allow_origins=["*"]`) so the Next.js frontend never hits CORS errors on `localhost`.