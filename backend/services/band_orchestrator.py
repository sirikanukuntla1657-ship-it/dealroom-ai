import logging
import os
import re
import shutil
import subprocess
from typing import Any, Optional

from models import BandMessage, ContradictionAlert, DealRoomBrief, EvidenceCard
from services.groq_client import GroqInferenceWrapper
from services.hindsight_service import DEAL_BANK, PLAYBOOK_BANK, HindsightService

logger = logging.getLogger(__name__)
WAR_ROOM_NAME = "#acme-deal-war-room"


def _find_band_cli() -> Optional[str]:
    """Locate the local Band Desktop CLI (`band.exe` / `band`)."""
    on_path = shutil.which("band")
    if on_path:
        return on_path
    candidate = os.path.expandvars(r"%LOCALAPPDATA%\Programs\jam\bin\band.exe")
    if os.path.isfile(candidate):
        return candidate
    return None


def _run_band_cmd(band_bin: str, args: list[str], timeout: float = 5.0) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [band_bin, *args],
        capture_output=True,
        text=True,
        timeout=timeout,
        check=False,
    )


def post_to_band_war_room(
    war_room_messages: list[BandMessage],
    proposed_action: str,
    room_name: str = WAR_ROOM_NAME,
) -> bool:
    """
    Post the @deal-strategist -> @sales-engineer handoff and approval request
    to the local Band Desktop room (#acme-deal-war-room).
    Never raises; logs a warning and returns False if Band Desktop is unavailable.
    """
    band_bin = _find_band_cli()
    if not band_bin:
        logger.warning("Band CLI not found; skipping live post to %s.", room_name)
        return False

    try:
        rooms_proc = _run_band_cmd(band_bin, ["room", "list"])
        if rooms_proc.returncode != 0:
            logger.warning(
                "Band room list failed (exit=%s): %s",
                rooms_proc.returncode,
                (rooms_proc.stderr or rooms_proc.stdout).strip(),
            )
            return False

        chat_id: Optional[str] = None
        target = room_name.lstrip("#").lower()
        for line in rooms_proc.stdout.splitlines():
            parts = line.strip().split(None, 1)
            if len(parts) == 2 and parts[1].strip().lstrip("#").lower() == target:
                chat_id = parts[0].strip()
                break

        if not chat_id:
            logger.warning("Band room %s not found in `band room list`.", room_name)
            return False

        # Fetch non-self participant IDs so --mention targets another participant/agent
        mention_ids: list[str] = []
        part_proc = _run_band_cmd(band_bin, ["room", "participants", chat_id])
        if part_proc.returncode == 0:
            for line in part_proc.stdout.splitlines():
                if "[owner]" in line:
                    continue
                match = re.search(r"id=([0-9a-fA-F-]+)", line)
                if match:
                    mention_ids.append(match.group(1))

        lines = ["[DealRoom AI — Stage 20 War Room Handoff]"]
        for msg in war_room_messages:
            lines.append(f"{msg.agent}: {msg.message}")
        lines.append(f"Proposed Action (Requires Human AE Approval): {proposed_action}")
        content = "\n".join(lines)

        send_args = ["room", "send"]
        if mention_ids:
            send_args.extend(["--mention", mention_ids[0]])
        send_args.extend([chat_id, content])

        send_proc = _run_band_cmd(band_bin, send_args)
        if send_proc.returncode != 0:
            logger.warning(
                "Band room send failed (exit=%s): %s",
                send_proc.returncode,
                (send_proc.stderr or send_proc.stdout).strip(),
            )
            return False

        return True
    except Exception as exc:
        logger.warning("Band Desktop integration error (returning JSON safely): %s", exc)
        return False


class BandWarRoomOrchestrator:
    """
    Coordinates #acme-deal-war-room (@deal-strategist + @sales-engineer)
    using isolated Hindsight memory banks and Groq inference.
    """

    def __init__(self, memory: HindsightService, groq_wrapper: GroqInferenceWrapper) -> None:
        self.memory = memory
        self.groq = groq_wrapper

    def generate_brief(
        self,
        *,
        prompt: str,
        stage: int,
        simulate_400: bool = False,
    ) -> tuple[str, DealRoomBrief, list[Any]]:
        # 1. Left Panel: Raw stateless Groq response (no memory)
        raw_messages = [
            {
                "role": "system",
                "content": (
                    "You are a stateless sales assistant with NO access to CRM history or prior call notes. "
                    "Provide concise generic pre-call preparation tips."
                ),
            },
            {"role": "user", "content": prompt},
        ]
        raw_groq_response, recovery_logs = self.groq.chat_completion(
            raw_messages,
            simulate_400=simulate_400,
            max_tokens=300,
        )

        # 2. Right Panel: Hindsight 4-way recall + skeptical reflect(skepticism=4)
        deal_count = self.memory.bank_count(DEAL_BANK)
        if stage == 1 or deal_count == 0:
            brief = self._stage_1_empty_brief()
            return raw_groq_response, brief, recovery_logs

        recalled = self.memory.parallel_recall_both_banks(
            deal_query=f"{prompt} Maya Raj Elena budget discount SOC2 EU residency",
            playbook_query="SOC2 Type II EU residency bridge letter sandbox discount",
        )
        reflection = self.memory.reflect(
            DEAL_BANK,
            query="Identify latest blockers, preferences, and contradictions for Acme FinTech.",
            skepticism=4,
        )

        if stage == 5 or deal_count <= 5:
            brief = self._stage_5_discovery_brief(recalled)
            return raw_groq_response, brief, recovery_logs

        brief = self._stage_20_contradiction_brief(recalled, reflection)
        if stage == 20:
            post_to_band_war_room(brief.band_war_room, brief.proposed_action)
        return raw_groq_response, brief, recovery_logs

    @staticmethod
    def _stage_1_empty_brief() -> DealRoomBrief:
        return DealRoomBrief(
            summary=(
                "• No prior touchpoints recorded for Acme FinTech yet.\n"
                "• Focus this first call on identifying current CRM pain points, migration timeline, and budget owner.\n"
                "• Confirm communication preferences with your primary stakeholder."
            ),
            contradiction_alert=ContradictionAlert(detected=False),
            evidence_cards=[],
            band_war_room=[
                BandMessage(
                    agent="@deal-strategist",
                    message=(
                        "Memory bank deal-acme-fintech is empty. Run structured discovery to establish "
                        "champion, budget, and timeline."
                    ),
                ),
                BandMessage(
                    agent="@sales-engineer",
                    message=(
                        "No security or technical blockers logged yet. Ask about existing CRM integrations "
                        "and InfoSec review milestones."
                    ),
                ),
            ],
            proposed_action="Run initial discovery call and log stakeholder roles, budget, and Q1 timeline.",
            requires_approval=False,
        )

    @staticmethod
    def _stage_5_discovery_brief(recalled: dict[str, list[dict[str, Any]]]) -> DealRoomBrief:
        deal_facts = recalled.get("deal_pricing_champion", [])
        cards = [
            EvidenceCard(
                source=fact["context"],
                bank=DEAL_BANK,
                tags=fact.get("tags", ["champion"]),
                snippet=fact["content"],
            )
            for fact in deal_facts[:3]
        ]
        return DealRoomBrief(
            summary=(
                "• Champion: Maya Lin (VP Ops) — keep prep in 3 concise Slack-style bullets (she dislikes long emails).\n"
                "• Timeline & Stack: Migrating off LegacyCRM with a hard Q1 deadline; requires billing API sync.\n"
                "• Budget: $120K ARR pre-approved for Q1; Maya is introducing VP Finance next week."
            ),
            contradiction_alert=ContradictionAlert(detected=False),
            evidence_cards=cards,
            band_war_room=[
                BandMessage(
                    agent="@deal-strategist",
                    message=(
                        "Maya confirmed $120K ARR budget and Q1 LegacyCRM deadline. "
                        "Prepare for VP Finance introduction next week."
                    ),
                ),
                BandMessage(
                    agent="@sales-engineer",
                    message=(
                        "Billing API sync scoped in Touchpoint #4. Keep technical summary to 3 crisp bullets "
                        "per Maya's Slack preference."
                    ),
                ),
            ],
            proposed_action=(
                "Send Maya a 3-bullet Slack-style pre-read confirming Q1 LegacyCRM cutover "
                "and billing API sync readiness."
            ),
            requires_approval=False,
        )

    @staticmethod
    def _stage_20_contradiction_brief(
        recalled: dict[str, list[dict[str, Any]]],
        reflection: dict[str, Any],
    ) -> DealRoomBrief:
        sec_facts = recalled.get("deal_security_ciso", [])
        playbook_sec = recalled.get("playbook_security", [])

        cards: list[EvidenceCard] = []
        for fact in sec_facts[:2]:
            cards.append(
                EvidenceCard(
                    source=fact["context"],
                    bank=DEAL_BANK,
                    tags=fact.get("tags", ["security", "blocker", "ciso"]),
                    snippet=fact["content"],
                )
            )
        for play in playbook_sec[:1]:
            cards.append(
                EvidenceCard(
                    source=play["context"],
                    bank=PLAYBOOK_BANK,
                    tags=play.get("tags", ["security", "playbook"]),
                    snippet=play["content"],
                )
            )

        contradiction_detected = bool(reflection.get("contradiction_detected", True))
        return DealRoomBrief(
            summary=(
                "• Pricing Resolved: VP Finance Raj dropped the 20% discount demand after ROI breakdown ($120K ARR intact); SalesFlow failed latency tests.\n"
                "• Critical Blocker: CISO Elena blocked sign-off pending SOC2 Type II report + EU data residency for London.\n"
                "• Winning Play: Offer FinServe Corp's 30-day isolated EU sandbox + VP-signed SOC2 Type II bridge letter for Q1 go-live."
            ),
            contradiction_alert=ContradictionAlert(
                detected=contradiction_detected,
                old_belief="Call 6: VP Finance Raj demanded a 20% discount.",
                new_truth="Call 17: Discount dropped after ROI; CISO Elena blocked sign-off pending SOC2 Type II + EU residency.",
            ),
            evidence_cards=cards,
            band_war_room=[
                BandMessage(
                    agent="@deal-strategist",
                    message=(
                        "Pricing objection is resolved. @sales-engineer CISO Elena is blocking on "
                        "SOC2 Type II + EU residency. What won FinServe Corp?"
                    ),
                ),
                BandMessage(
                    agent="@sales-engineer",
                    message=(
                        "Recalled from playbook-win-loss: Offer the 30-day EU sandbox + SOC2 Type II "
                        "bridge letter. Ready for AE approval."
                    ),
                ),
            ],
            proposed_action="Send FinServe Corp SOC2 Bridge Letter + 30-Day EU Sandbox offer to CISO Elena.",
            requires_approval=True,
        )
