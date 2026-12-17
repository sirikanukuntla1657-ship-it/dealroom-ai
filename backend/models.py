from typing import Literal, Optional
from pydantic import BaseModel, Field


class SeedRequest(BaseModel):
    stage: Literal[1, 5, 20] = Field(
        ...,
        description="1: empty deal-acme-fintech, 5: touchpoints 1-5, 20: touchpoints 6-20 + 10 playbook snippets",
    )


class SeedResponse(BaseModel):
    status: str = "ok"
    touchpoints_loaded: int
    playbook_loaded: int = 0
    bank_id: str = "deal-acme-fintech"


class BriefRequest(BaseModel):
    prompt: str = Field(default="Prep me for Acme FinTech")
    stage: Literal[1, 5, 20] = 20
    simulate_400: bool = False
    demo_replay: bool = False


class ContradictionAlert(BaseModel):
    detected: bool = False
    old_belief: str = ""
    new_truth: str = ""


class EvidenceCard(BaseModel):
    source: str
    bank: str
    tags: list[str]
    snippet: str


class BandMessage(BaseModel):
    agent: str
    message: str


class DealRoomBrief(BaseModel):
    summary: str
    contradiction_alert: ContradictionAlert
    evidence_cards: list[EvidenceCard]
    band_war_room: list[BandMessage]
    proposed_action: str
    requires_approval: bool


class RecoveryLogEntry(BaseModel):
    timestamp: str
    error_code: int
    attempt: int
    model: str
    temperature: float
    status: str
    detail: str


class BriefResponse(BaseModel):
    raw_groq_response: str
    dealroom_brief: DealRoomBrief
    recovery_logs: list[RecoveryLogEntry] = Field(default_factory=list)
    latency_ms: int


class ApproveRequest(BaseModel):
    action: Literal["approved", "rejected"]
    note: Optional[str] = ""


class ApproveResponse(BaseModel):
    status: str = "recorded"
    retained_in_bank: str = "deal-acme-fintech"
