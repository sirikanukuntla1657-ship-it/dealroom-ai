import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import (
    ApproveRequest,
    ApproveResponse,
    BriefRequest,
    BriefResponse,
    RecoveryLogEntry,
    SeedRequest,
    SeedResponse,
)
from services.band_orchestrator import BandWarRoomOrchestrator
from services.groq_client import FALLBACK_MODEL, PRIMARY_MODEL, GroqInferenceWrapper
from services.hindsight_service import DEAL_BANK, PLAYBOOK_BANK, HindsightService

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

# Load root .env first, then backend/.env if present
load_dotenv(BASE_DIR.parent / ".env")
load_dotenv(BASE_DIR / ".env", override=True)

app = FastAPI(
    title="DealRoom AI Backend",
    description="B2B sales deal-intelligence & objection-memory war room powered by Hindsight Memory, Groq, and Band AI.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

memory_orchestrator = HindsightService()
groq_wrapper = GroqInferenceWrapper()
war_room = BandWarRoomOrchestrator(memory=memory_orchestrator, groq_wrapper=groq_wrapper)


def _load_json(filename: str) -> list | dict:
    path = DATA_DIR / filename
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def _is_demo_replay(req_flag: bool) -> bool:
    env_flag = os.getenv("DEMO_REPLAY", "false").strip().lower() in {"1", "true", "yes"}
    return req_flag or env_flag


@app.get("/")
def root() -> dict:
    return {
        "service": "DealRoom AI Backend",
        "status": "running",
        "docs": "/docs",
        "health": "/health",
        "endpoints": ["/api/seed", "/api/brief", "/api/approve"],
    }


@app.get("/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "demo_replay": _is_demo_replay(False),
        "groq_configured": groq_wrapper.is_configured(),
        "deal_bank_count": memory_orchestrator.bank_count(DEAL_BANK),
        "playbook_bank_count": memory_orchestrator.bank_count(PLAYBOOK_BANK),
    }


@app.post("/api/seed", response_model=SeedResponse)
def seed_memory(req: SeedRequest) -> SeedResponse:
    touchpoints = _load_json("acme_touchpoints.json")
    playbook_snippets = _load_json("playbook_snippets.json")

    if req.stage == 1:
        memory_orchestrator.reset_bank(DEAL_BANK)
        return SeedResponse(status="ok", touchpoints_loaded=0, playbook_loaded=0, bank_id=DEAL_BANK)

    if req.stage == 5:
        memory_orchestrator.reset_bank(DEAL_BANK)
        first_five = [tp for tp in touchpoints if tp["touchpoint_number"] <= 5]
        for tp in first_five:
            memory_orchestrator.retain(
                DEAL_BANK,
                content=tp["content"],
                context=tp["context"],
                tags=tp["tags"],
                timestamp=tp["timestamp"],
            )
        return SeedResponse(
            status="ok",
            touchpoints_loaded=len(first_five),
            playbook_loaded=0,
            bank_id=DEAL_BANK,
        )

    # stage == 20: ensure touchpoints 1-20 are in deal-acme-fintech and 10 plays in playbook-win-loss
    if memory_orchestrator.bank_count(DEAL_BANK) < 5:
        for tp in touchpoints:
            memory_orchestrator.retain(
                DEAL_BANK,
                content=tp["content"],
                context=tp["context"],
                tags=tp["tags"],
                timestamp=tp["timestamp"],
            )
    else:
        for tp in [t for t in touchpoints if t["touchpoint_number"] > 5]:
            memory_orchestrator.retain(
                DEAL_BANK,
                content=tp["content"],
                context=tp["context"],
                tags=tp["tags"],
                timestamp=tp["timestamp"],
            )

    memory_orchestrator.reset_bank(PLAYBOOK_BANK)
    for play in playbook_snippets:
        memory_orchestrator.retain(
            PLAYBOOK_BANK,
            content=play["content"],
            context=play["context"],
            tags=play["tags"],
        )

    return SeedResponse(
        status="ok",
        touchpoints_loaded=len(touchpoints),
        playbook_loaded=len(playbook_snippets),
        bank_id=DEAL_BANK,
    )


@app.post("/api/brief", response_model=BriefResponse)
def generate_brief(req: BriefRequest) -> BriefResponse:
    if _is_demo_replay(req.demo_replay):
        cache = _load_json("demo_replay_cache.json")
        cached = cache.get(str(req.stage))
        if not cached:
            raise HTTPException(status_code=404, detail=f"No cached replay for stage {req.stage}")

        response = BriefResponse(**cached)
        if req.simulate_400:
            now = datetime.now(timezone.utc).isoformat()
            response.recovery_logs = [
                RecoveryLogEntry(
                    timestamp=now,
                    error_code=400,
                    attempt=1,
                    model=PRIMARY_MODEL,
                    temperature=0.6,
                    status="retrying",
                    detail=f"HTTP 400 tool_use_failed on {PRIMARY_MODEL}; stepping temperature 0.6 -> 0.4",
                ),
                RecoveryLogEntry(
                    timestamp=now,
                    error_code=400,
                    attempt=2,
                    model=PRIMARY_MODEL,
                    temperature=0.4,
                    status="retrying",
                    detail=f"HTTP 400 tool_use_failed on {PRIMARY_MODEL}; stepping temperature 0.4 -> 0.2",
                ),
                RecoveryLogEntry(
                    timestamp=now,
                    error_code=200,
                    attempt=3,
                    model=FALLBACK_MODEL,
                    temperature=0.2,
                    status="fallback_succeeded",
                    detail=f"Fallback to {FALLBACK_MODEL} succeeded at temperature=0.2",
                ),
            ]
        return response

    start = time.perf_counter()
    raw_groq_response, dealroom_brief, recovery_logs = war_room.generate_brief(
        prompt=req.prompt,
        stage=req.stage,
        simulate_400=req.simulate_400,
    )
    latency_ms = int((time.perf_counter() - start) * 1000)

    return BriefResponse(
        raw_groq_response=raw_groq_response,
        dealroom_brief=dealroom_brief,
        recovery_logs=recovery_logs,
        latency_ms=latency_ms,
    )


@app.post("/api/approve", response_model=ApproveResponse)
def approve_action(req: ApproveRequest) -> ApproveResponse:
    note_text = (req.note or "").strip() or f"AE {req.action} proposed war-room action."
    memory_orchestrator.retain(
        DEAL_BANK,
        content=f"Human AE Sign-Off ({req.action.upper()}): {note_text}",
        context="Human AE Governance Decision",
        tags=["champion", "security", "ciso"],
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
    return ApproveResponse(status="recorded", retained_in_bank=DEAL_BANK)
