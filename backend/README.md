# DealRoom AI — Backend (FastAPI)

## Setup & Single-Command Startup

1. Copy `.env.example` from the repository root to `.env` (or `backend/.env`) and add your keys:
   - `HINDSIGHT_API_KEY`
   - `GROQ_API_KEY`
   - `DEMO_REPLAY=false`

2. Install dependencies:
```bash
cd backend
python -m pip install -r requirements.txt
```

3. Start the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```

## Endpoints
- `GET /health` — Health and bank count check
- `POST /api/seed` — Deterministic seeding (`{"stage": 1 | 5 | 20}`)
- `POST /api/brief` — Side-by-side Raw Groq vs. DealRoom AI brief (`{"prompt": "...", "stage": 1 | 5 | 20, "simulate_400": false, "demo_replay": false}`)
- `POST /api/approve` — Human AE sign-off retained in `deal-acme-fintech` (`{"action": "approved" | "rejected", "note": "..."}`)
