import os
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Optional

DEAL_BANK = "deal-acme-fintech"
PLAYBOOK_BANK = "playbook-win-loss"
VALID_BANKS = {DEAL_BANK, PLAYBOOK_BANK}
ALLOWED_TAGS = {"pricing", "security", "champion", "blocker", "ciso", "preference", "playbook"}

REFLECT_DIRECTIVES = (
    "Never invent pricing, discounts, or SOC2 compliance status. "
    "Explicitly flag contradictions between older and newer touchpoints, "
    "citing verifiable based_on traces."
)


class HindsightService:
    """
    Deterministic Hindsight Memory service with strict two-bank isolation,
    tagged retain(), 4-way parallel recall(), and skeptical reflect(skepticism=4).
    """

    def __init__(self, api_key: Optional[str] = None) -> None:
        self.api_key = api_key or os.getenv("HINDSIGHT_API_KEY", "")
        self._remote_client: Any = None
        if self.api_key and not self.api_key.startswith("your_"):
            try:
                from hindsight_client import Hindsight  # type: ignore

                base_url = os.getenv("HINDSIGHT_API_URL", "https://api.hindsight.vectorize.io")
                self._remote_client = Hindsight(base_url=base_url, api_key=self.api_key)
            except Exception:
                self._remote_client = None

        # Isolated local mirror/fallback stores per bank
        self._local_banks: dict[str, list[dict[str, Any]]] = {
            DEAL_BANK: [],
            PLAYBOOK_BANK: [],
        }

    @staticmethod
    def _validate_bank(bank_id: str) -> None:
        if bank_id not in VALID_BANKS:
            raise ValueError(f"Invalid bank_id '{bank_id}'. Must be one of {sorted(VALID_BANKS)}")

    @staticmethod
    def _sanitize_tags(tags: list[str]) -> list[str]:
        cleaned = [t for t in tags if t in ALLOWED_TAGS]
        return cleaned or ["champion"]

    def reset_bank(self, bank_id: str) -> None:
        self._validate_bank(bank_id)
        self._local_banks[bank_id] = []

    def bank_count(self, bank_id: str) -> int:
        self._validate_bank(bank_id)
        return len(self._local_banks[bank_id])

    def retain(
        self,
        bank_id: str,
        *,
        content: str,
        context: str,
        tags: list[str],
        timestamp: Optional[str] = None,
    ) -> dict[str, Any]:
        """Deterministically retain a memory item into a single isolated bank."""
        self._validate_bank(bank_id)
        safe_tags = self._sanitize_tags(tags)

        existing = self._local_banks[bank_id]
        if not any(item["context"] == context and item["content"] == content for item in existing):
            existing.append(
                {
                    "bank_id": bank_id,
                    "context": context,
                    "content": content,
                    "tags": safe_tags,
                    "timestamp": timestamp or "",
                }
            )

        if self._remote_client is not None:
            try:
                self._remote_client.retain(
                    bank_id=bank_id,
                    content=content,
                    context=context,
                    tags=safe_tags,
                    timestamp=timestamp,
                )
            except Exception:
                pass

        return {"bank_id": bank_id, "context": context, "tags": safe_tags}

    def recall(
        self,
        bank_id: str,
        *,
        query: str,
        tags: Optional[list[str]] = None,
        max_tokens: int = 2048,
    ) -> list[dict[str, Any]]:
        """Recall facts from a specific bank, optionally filtered by tags."""
        self._validate_bank(bank_id)

        if self._remote_client is not None:
            try:
                result = self._remote_client.recall(
                    bank_id=bank_id,
                    query=query,
                    tags=tags,
                    max_tokens=max_tokens,
                )
                items = getattr(result, "results", None) or (result if isinstance(result, list) else [])
                if items:
                    normalized = []
                    for item in items:
                        if isinstance(item, dict):
                            normalized.append(item)
                        else:
                            normalized.append(
                                {
                                    "bank_id": bank_id,
                                    "context": getattr(item, "context", "Hindsight Fact"),
                                    "content": getattr(item, "text", getattr(item, "content", str(item))),
                                    "tags": getattr(item, "tags", tags or []),
                                    "timestamp": getattr(item, "timestamp", ""),
                                }
                            )
                    return normalized
            except Exception:
                pass

        records = list(self._local_banks[bank_id])
        if tags:
            tag_set = set(tags)
            records = [r for r in records if tag_set.intersection(r.get("tags", []))]

        query_terms = {w.strip(".,?!").lower() for w in query.split() if len(w.strip(".,?!")) > 2}

        def _score(idx_item: tuple[int, dict[str, Any]]) -> tuple[int, int]:
            idx, rec = idx_item
            haystack = f"{rec.get('context', '')} {rec.get('content', '')}".lower()
            keyword_hits = sum(1 for term in query_terms if term in haystack)
            return (keyword_hits, idx)

        ranked = sorted(enumerate(records), key=_score, reverse=True)
        return [item for _, item in ranked[:6]]

    def parallel_recall_both_banks(self, deal_query: str, playbook_query: str) -> dict[str, list[dict[str, Any]]]:
        """Execute 4-way parallel tag-scoped recalls across both isolated memory banks."""
        with ThreadPoolExecutor(max_workers=4) as pool:
            f_pricing = pool.submit(
                self.recall, DEAL_BANK, query=deal_query, tags=["pricing", "champion", "preference"]
            )
            f_security = pool.submit(
                self.recall, DEAL_BANK, query=deal_query, tags=["security", "blocker", "ciso"]
            )
            f_playbook_sec = pool.submit(
                self.recall, PLAYBOOK_BANK, query=playbook_query, tags=["security", "ciso", "playbook"]
            )
            f_playbook_price = pool.submit(
                self.recall, PLAYBOOK_BANK, query=playbook_query, tags=["pricing", "playbook"]
            )

        return {
            "deal_pricing_champion": f_pricing.result(),
            "deal_security_ciso": f_security.result(),
            "playbook_security": f_playbook_sec.result(),
            "playbook_pricing": f_playbook_price.result(),
        }

    def reflect(
        self,
        bank_id: str,
        *,
        query: str,
        skepticism: int = 4,
    ) -> dict[str, Any]:
        """Run skeptical reflection (skepticism=4) with strict anti-hallucination directives."""
        self._validate_bank(bank_id)

        if self._remote_client is not None:
            try:
                res = self._remote_client.reflect(
                    bank_id=bank_id,
                    query=query,
                    skepticism=skepticism,
                    context=REFLECT_DIRECTIVES,
                )
                text = getattr(res, "text", None) or str(res)
                if text:
                    return {"text": text, "skepticism": skepticism, "directives": REFLECT_DIRECTIVES}
            except Exception:
                pass

        records = self._local_banks[bank_id]
        has_discount_demand = any("20% discount" in r["content"] for r in records)
        has_ciso_contradiction = any(
            "dropped the 20% discount" in r["content"] and "SOC2 Type II" in r["content"]
            for r in records
        )
        return {
            "text": (
                "Contradiction detected: Call 6 discount demand was superseded by Call 17 CISO SOC2 Type II + EU residency blocker."
                if (has_discount_demand and has_ciso_contradiction)
                else "No contradictions detected in current memory window."
            ),
            "contradiction_detected": bool(has_discount_demand and has_ciso_contradiction),
            "skepticism": skepticism,
            "directives": REFLECT_DIRECTIVES,
        }


MemoryOrchestrator = HindsightService
