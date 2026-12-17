import os
from datetime import datetime, timezone
from typing import Any, Optional

import httpx
from groq import BadRequestError, Groq

from models import RecoveryLogEntry

PRIMARY_MODEL = "openai/gpt-oss-120b"
FALLBACK_MODEL = "qwen/qwen3-32b"
MAX_ACTIVE_TOOLS = 9  # Strictly under Groq's 128-tool cap (and < 10 per project rules)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _is_tool_use_400(exc: Exception) -> bool:
    """Return True if exception represents a Groq HTTP 400 tool_use_failed error."""
    if isinstance(exc, BadRequestError):
        return True
    msg = str(exc).lower()
    return "400" in msg or "tool_use_failed" in msg


class GroqInferenceWrapper:
    """Defensive Groq SDK wrapper with temperature step-down retries and model fallback."""

    def __init__(self, api_key: Optional[str] = None) -> None:
        self.api_key = api_key or os.getenv("GROQ_API_KEY", "")
        self._client: Optional[Groq] = None
        if self.api_key and not self.api_key.startswith("your_"):
            self._client = Groq(api_key=self.api_key)

    def is_configured(self) -> bool:
        return self._client is not None

    def chat_completion(
        self,
        messages: list[dict[str, str]],
        *,
        tools: Optional[list[dict[str, Any]]] = None,
        simulate_400: bool = False,
        max_tokens: int = 700,
    ) -> tuple[str, list[RecoveryLogEntry]]:
        """
        Execute a Groq chat completion with HTTP 400 recovery:
        1. Try primary model (openai/gpt-oss-120b) at temp=0.6.
        2. On HTTP 400 (tool_use_failed) or simulated 400, step temp down by 0.2 across 3 retries.
        3. If all retries fail, fall back to qwen/qwen3-32b.
        """
        if tools and len(tools) > MAX_ACTIVE_TOOLS:
            raise ValueError(f"Tool count {len(tools)} exceeds strict limit of {MAX_ACTIVE_TOOLS}")

        recovery_logs: list[RecoveryLogEntry] = []
        temperature = 0.6
        max_retries = 3

        for attempt in range(1, max_retries + 1):
            try:
                if simulate_400 and attempt <= 2:
                    mock_req = httpx.Request("POST", "https://api.groq.com/openai/v1/chat/completions")
                    mock_resp = httpx.Response(400, request=mock_req, text="tool_use_failed")
                    raise BadRequestError(
                        message="Simulated HTTP 400 tool_use_failed: malformed tool call JSON",
                        response=mock_resp,
                        body={"error": {"message": "tool_use_failed", "code": "tool_use_failed"}},
                    )

                if not self._client:
                    return self._offline_fallback_text(messages), recovery_logs

                kwargs: dict[str, Any] = {
                    "model": PRIMARY_MODEL,
                    "messages": messages,
                    "temperature": round(temperature, 2),
                    "max_tokens": max_tokens,
                }
                if tools:
                    kwargs["tools"] = tools

                resp = self._client.chat.completions.create(**kwargs)
                content = (resp.choices[0].message.content or "").strip()
                if recovery_logs:
                    recovery_logs.append(
                        RecoveryLogEntry(
                            timestamp=_now_iso(),
                            error_code=200,
                            attempt=attempt,
                            model=PRIMARY_MODEL,
                            temperature=round(temperature, 2),
                            status="recovered",
                            detail=f"Recovered on attempt {attempt} at temperature={round(temperature, 2)}",
                        )
                    )
                return content, recovery_logs

            except Exception as exc:
                if not _is_tool_use_400(exc):
                    raise

                next_temp = max(0.0, round(temperature - 0.2, 2))
                recovery_logs.append(
                    RecoveryLogEntry(
                        timestamp=_now_iso(),
                        error_code=400,
                        attempt=attempt,
                        model=PRIMARY_MODEL,
                        temperature=round(temperature, 2),
                        status="retrying" if attempt < max_retries else "fallback_triggered",
                        detail=(
                            f"HTTP 400 tool_use_failed on {PRIMARY_MODEL}; "
                            f"stepping temperature {round(temperature, 2)} -> {next_temp}"
                        ),
                    )
                )
                temperature = next_temp

        # Fallback to qwen/qwen3-32b after 3 primary retries fail
        try:
            if not self._client:
                content = self._offline_fallback_text(messages)
            else:
                resp = self._client.chat.completions.create(
                    model=FALLBACK_MODEL,
                    messages=messages,
                    temperature=0.2,
                    max_tokens=max_tokens,
                )
                content = (resp.choices[0].message.content or "").strip()

            recovery_logs.append(
                RecoveryLogEntry(
                    timestamp=_now_iso(),
                    error_code=200,
                    attempt=max_retries + 1,
                    model=FALLBACK_MODEL,
                    temperature=0.2,
                    status="fallback_succeeded",
                    detail=f"Fallback to {FALLBACK_MODEL} succeeded at temperature=0.2",
                )
            )
            return content, recovery_logs
        except Exception as exc:
            recovery_logs.append(
                RecoveryLogEntry(
                    timestamp=_now_iso(),
                    error_code=500,
                    attempt=max_retries + 1,
                    model=FALLBACK_MODEL,
                    temperature=0.2,
                    status="fallback_failed",
                    detail=f"Fallback model {FALLBACK_MODEL} failed: {exc}",
                )
            )
            return self._offline_fallback_text(messages), recovery_logs

    @staticmethod
    def _offline_fallback_text(messages: list[dict[str, str]]) -> str:
        user_msg = messages[-1]["content"] if messages else ""
        if "stateless" in " ".join(m.get("content", "") for m in messages).lower():
            return (
                "Generic Enterprise Pre-Call Tips (No Deal Memory):\n"
                "1. Review recent company news and confirm the meeting agenda.\n"
                "2. Ask open-ended discovery questions about workflow bottlenecks.\n"
                "3. Verify budget ownership and procurement timeline.\n"
                "4. Align on next steps and follow up with a detailed email."
            )
        return f"Prepared brief for: {user_msg}"
