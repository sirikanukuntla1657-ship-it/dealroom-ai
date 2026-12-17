# Technical Architecture: DealRoom AI

## 1. High-Level System Architecture
```text
+-------------------------------------------------------------------+
|               FRONTEND: Next.js (App Router + Tailwind)           |
|  - Split-Screen UI (Raw Groq vs. DealRoom AI)                     |
|  - Interaction 1 / 5 / 20 Stepper & Contradiction Alert Badge     |
|  - based_on Evidence Cards & Human AE Approval Controls           |
|  - Live Tool-Call Recovery Log & Demo Replay Toggle               |
+---------------------------------+---------------------------------+
                                  | HTTP / REST (JSON)
                                  v
+-------------------------------------------------------------------+
|                    BACKEND: FastAPI (Python 3.11+)                |
|                                                                   |
|  1. Groq Inference Wrapper                                        |
|     - Primary: openai/gpt-oss-120b                                |
|     - Fallback: qwen/qwen3-32b                                    |
|     - Error Handler: Catches HTTP 400 tool_use_failed,            |
|       steps temperature -0.2 across 3 retries, then falls back.   |
|     - Strict Limit: < 10 active tools (Groq cap is 128).          |
|                                                                   |
|  2. Deterministic Memory Orchestrator                             |
|     - Calls hindsight_client.retain() directly in Python code     |
|       (NEVER relies on LLM tool-calls to save memories).          |
|                                                                   |
|  3. Demo Replay Cache                                             |
|     - If DEMO_REPLAY=true, serves pre-recorded JSON responses.    |
+----------------+----------------------------------+---------------+
                 |                                  |
                 v                                  v
+--------------------------------+  +-------------------------------+
|      Hindsight Cloud SDK       |  |     Band AI Desktop (jamd)    |
|  - Bank 1: deal-acme-fintech   |  |  - Room: #acme-deal-war-room  |
|  - Bank 2: playbook-win-loss   |  |  - @deal-strategist           |
|  - 4-way recall() + tags       |  |  - @sales-engineer            |
|  - reflect(skepticism=4)       |  |  - Human AE Approval Loop     |
+--------------------------------+  +-------------------------------+
```

## 2. Tech Stack
* **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Lucide React icons.
* **Backend:** Python 3.11+, FastAPI, Uvicorn, Pydantic.
* **Memory Layer:** `hindsight-client` connected to Hindsight Cloud.
* **LLM Inference:** `groq` Python SDK (`openai/gpt-oss-120b` primary, `qwen/qwen3-32b` fallback).
* **Multi-Agent Layer:** Band AI Desktop (`band.ai` with local `jamd` daemon).

## 3. Defensive Groq Wrapper Specification
All LLM calls must pass through `backend/services/groq_client.py`:
1. Attempt call with `model="openai/gpt-oss-120b"` and initial `temperature=0.6`.
2. If Groq returns `HTTP 400` (`tool_use_failed`) or malformed tool output:
   * Log the event to the in-memory `recovery_logs` list (with timestamp, error code, attempt number, and new temperature).
   * Decrement temperature by `0.2` (`0.6 -> 0.4 -> 0.2`) and retry up to 3 times.
3. If all 3 retries fail, automatically fall back to `model="qwen/qwen3-32b"` and log the fallback success.
4. Provide a `simulate_400: bool = False` flag on the `/brief` endpoint so the presenter can trigger a live recovery demonstration on stage.

## 4. FastAPI JSON Contracts

### `POST /api/seed`
Seeds touchpoints deterministically into Hindsight Cloud.
* **Request:** `{ "stage": 1 | 5 | 20 }`
  * `1`: Resets/uses empty state for `deal-acme-fintech`.
  * `5`: Retains touchpoints 1–5 into `deal-acme-fintech`.
  * `20`: Retains touchpoints 6–20 into `deal-acme-fintech` and 10 win/loss plays into `playbook-win-loss`.
* **Response:** `{ "status": "ok", "touchpoints_loaded": 20, "bank_id": "deal-acme-fintech" }`

### `POST /api/brief`
Generates the side-by-side comparison brief.
* **Request:** `{ "prompt": "Prep me for Acme FinTech", "stage": 1 | 5 | 20, "simulate_400": false, "demo_replay": false }`
* **Response:**
```json
{
  "raw_groq_response": "Generic discovery tips...",
  "dealroom_brief": {
    "summary": "Concise Slack-style bullets...",
    "contradiction_alert": {
      "detected": true,
      "old_belief": "Call 6: VP Finance Raj demanded a 20% discount.",
      "new_truth": "Call 17: Discount dropped after ROI; CISO Elena blocked sign-off pending SOC2 Type II + EU residency."
    },
    "evidence_cards": [
      {
        "source": "Touchpoint #17 CISO Security Review Email",
        "bank": "deal-acme-fintech",
        "tags": ["security", "blocker", "ciso"],
        "snippet": "CISO Elena blocked sign-off pending SOC2 Type II + EU residency."
      }
    ],
    "band_war_room": [
      { "agent": "@deal-strategist", "message": "Pricing objection is resolved. @sales-engineer CISO Elena is blocking on SOC2 Type II + EU residency. What won FinServe Corp?" },
      { "agent": "@sales-engineer", "message": "Recalled from playbook-win-loss: Offer the 30-day EU sandbox + SOC2 Type II bridge letter. Ready for AE approval." }
    ],
    "proposed_action": "Send FinServe Corp SOC2 Bridge Letter + 30-Day EU Sandbox offer to CISO Elena.",
    "requires_approval": true
  },
  "recovery_logs": [],
  "latency_ms": 1420
}
```

### `POST /api/approve`
Records Human AE sign-off and retains the approval decision in Hindsight.
* **Request:** `{ "action": "approved" | "rejected", "note": "Approved sending bridge letter to Elena." }`
* **Response:** `{ "status": "recorded", "retained_in_bank": "deal-acme-fintech" }`

## 5. Environment Variables (`.env`)
```env
HINDSIGHT_API_KEY=your_hindsight_cloud_key
GROQ_API_KEY=your_groq_api_key
DEMO_REPLAY=false
NEXT_PUBLIC_API_URL=http://localhost:8000
```