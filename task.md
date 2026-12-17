# 24-Hour 2-Person Sprint Plan & Task Checklist

## Team Roles
* **Person 1 (P1):** AI, Hindsight Memory & Backend Lead
* **Person 2 (P2):** Frontend UI, Dataset, Demo & Content Lead

---

## Hours 0–2: Setup & Contracts
- [ ] **P1:** Register at Hindsight Cloud, go to **Billing** (after signup), apply code `MEMHACK1218` ($50 credits). Save API Key.
- [ ] **P1:** Get Groq API key (`console.groq.com`).
- [ ] **P1:** Download & install Band AI Desktop (`band.ai`), verify `jamd` daemon runs, create room `#acme-deal-war-room`.
- [ ] **P2:** Review the 3-minute demo script in `prd.md`.
- [ ] **Both:** Put all 6 `.md` files into the project folder and open it in Antigravity.

## Hours 2–8: Core Build
- [ ] **P1:** Prompt Antigravity to build the `/backend` FastAPI app with `groq_client.py` (400 retry + `qwen/qwen3-32b` fallback).
- [ ] **P1:** Prompt Antigravity to wire Hindsight Cloud (`deal-acme-fintech` and `playbook-win-loss`), deterministic `retain()`, 4-way `recall()`, and `reflect(skepticism=4)`.
- [ ] **P2:** Prompt Antigravity to generate the 20-touchpoint `acme_touchpoints.json` and 10-snippet `playbook_snippets.json`.
- [ ] **P2:** Prompt Antigravity to build the `/frontend` Next.js Split-Screen UI with the Interaction 1 / 5 / 20 stepper.

## Hours 8–14: Integration & Reliability
- [ ] **P1:** Connect `@deal-strategist` and `@sales-engineer` in Band Desktop `#acme-deal-war-room`.
- [ ] **P1:** Generate `demo_replay_cache.json` so Demo Replay Mode works offline.
- [ ] **P2:** Wire Frontend to FastAPI endpoints (`/api/seed`, `/api/brief`, `/api/approve`).
- [ ] **P2:** Verify Contradiction Alert badge, `based_on` evidence cards, Human AE Approve button, and Tool-Call Recovery Log.

### Hour-10 Cut List (Apply Ruthlessly if Behind Schedule)
1. Cut any live CRM/Zoom webhooks -> rely 100% on the Interaction 1/5/20 buttons.
2. Cut any graph visualizations -> keep `based_on` facts as clean cards.
3. Keep `Acme FinTech ($120K ARR)` hardcoded as the single workspace.

## Hours 14–18: Freeze & Demo Video
- [ ] **P1:** **CODE FREEZE at Hour 14.** Test Groq 400 simulation and Band `@mentions` 3 times.
- [ ] **P2:** Record a crisp 1080p 3-minute Demo Video at **Hour 16** while the app is stable.
- [ ] **P2:** Polish `README.md` (include 30s split-screen GIF, $50/mo ROI, architecture diagram, Hindsight 3-tier explanation, 3-command Quickstart, and "Current Limits").

## Hours 18–24: Mandatory Content & Submission (BOTH MEMBERS)
- [ ] **P1:** Publish Article ("Why Stateless Sales Bots Lose Enterprise Deals"), Social Post, and Video.
- [ ] **P2:** Publish Article, Social Post, and Video.
- [ ] **Both:** Rehearse the 3-minute live pitch 3 times and prepare for Judge Q&A.
- [ ] **P2:** Submit GitHub repo, Demo Video, Live Demo link, Memory Doc, and all Content links **2 hours before deadline**.