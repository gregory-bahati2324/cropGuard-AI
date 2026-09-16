"""
Advisory chat: turns a diagnosis label (+ optional follow-up question, +
optional prior conversation turns) into a farmer-friendly answer.

Tries Anthropic Claude first, then Google Gemini if a Claude call isn't
possible (no key, or the call failed), and raises if neither is
configured/working. The frontend is responsible for falling back to the
static offline knowledge doc when this raises — see AdvisoryService in
frontend/src/lib/api.ts, which mirrors the original app's behavior.

Conversation memory: the frontend keeps each chat's messages in the
browser (see frontend/src/lib/chatHistory.ts) and resends them as
`history` on every follow-up question. This module turns the diagnosis
context into a system prompt and `history` + the new question into a
proper multi-turn message list, so the model can refer back to what it
already told the farmer instead of treating every question in isolation.
"""
import httpx

from . import config
from .schemas import ChatTurn

LANGUAGE_NAMES = {"en": "English", "sw": "Swahili"}


class AdvisoryError(RuntimeError):
    pass


def _friendly_name(label: str, crop: str) -> str:
    if "healthy" in label.lower():
        return "Healthy"
    without_crop = label.replace(f"{crop}-", "", 1)
    cleaned = without_crop.replace("-leaf", "").replace("anthra", "anthracnose").replace("-", " ")
    return " ".join(w.capitalize() for w in cleaned.split(" ") if w)


def _build_system_prompt(crop: str, condition: str, language: str) -> str:
    lang_name = LANGUAGE_NAMES.get(language, "English")
    return (
        f"You are an agricultural extension advisor helping a smallholder "
        f"farmer in Tanzania. Their {crop} plant was just diagnosed as: "
        f"{condition}.\n\n"
        f"Answer in {lang_name}, in plain, simple, respectful language a "
        f"farmer with no technical background can act on immediately. "
        f"Use short paragraphs and a few **bold** key terms or bullet "
        f"points where that helps, but keep the whole answer well under "
        f"250 words. Don't use markdown headings (#).\n\n"
        f"This may be an ongoing conversation with the farmer about this "
        f"diagnosis — use the earlier turns for context, stay consistent "
        f"with what you already told them, and don't repeat yourself "
        f"unnecessarily."
    )


def _build_turn_content(crop: str, condition: str, question: str | None) -> str:
    """The content of the *new* turn being asked right now — either the
    farmer's follow-up question, or (when there's no question) the initial
    diagnosis-explanation request."""
    if question:
        return f'The farmer is now asking a follow-up question about this diagnosis: "{question}"\nAnswer that specific question directly.'

    if condition == "Healthy":
        return f"Briefly reassure the farmer their {crop} looks healthy, and give 2-3 practical tips to keep it that way."

    return (
        f"Explain: what {condition} is and what causes it, how to tell "
        f"it apart from other problems, how it spreads, and concrete "
        f"steps to treat it and stop it spreading. If relevant, briefly "
        f"note whether any part of the current harvest is still safe to "
        f"use."
    )


def _build_messages(history: list[ChatTurn], turn_content: str) -> list[dict]:
    messages = [{"role": h.role, "content": h.content} for h in history]
    messages.append({"role": "user", "content": turn_content})
    return messages


async def _ask_claude(system: str, messages: list[dict]) -> str:
    if not config.ANTHROPIC_API_KEY:
        raise AdvisoryError("Anthropic API key not configured")

    async with httpx.AsyncClient(timeout=config.LLM_TIMEOUT_SECONDS) as client:
        response = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": config.ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": config.ANTHROPIC_MODEL,
                "max_tokens": 700,
                "system": system,
                "messages": messages,
            },
        )
        response.raise_for_status()
        data = response.json()
        parts = [b["text"] for b in data.get("content", []) if b.get("type") == "text"]
        text = "\n".join(parts).strip()
        if not text:
            raise AdvisoryError("Claude returned an empty response")
        return text


async def _ask_gemini(system: str, messages: list[dict]) -> str:
    if not config.GOOGLE_API_KEY:
        raise AdvisoryError("Google API key not configured")

    # Gemini's chat format uses "model" (not "assistant") for the model's
    # own earlier turns.
    contents = [
        {"role": "model" if m["role"] == "assistant" else "user", "parts": [{"text": m["content"]}]}
        for m in messages
    ]

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{config.GEMINI_MODEL}:generateContent?key={config.GOOGLE_API_KEY}"
    )
    async with httpx.AsyncClient(timeout=config.LLM_TIMEOUT_SECONDS) as client:
        response = await client.post(
            url,
            json={"system_instruction": {"parts": [{"text": system}]}, "contents": contents},
        )
        response.raise_for_status()
        data = response.json()
        try:
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
        except (KeyError, IndexError):
            raise AdvisoryError("Gemini returned an unexpected response shape")
        if not text:
            raise AdvisoryError("Gemini returned an empty response")
        return text


async def get_answer(
    label: str,
    crop: str,
    question: str | None,
    language: str,
    history: list[ChatTurn] | None = None,
) -> tuple[str, str]:
    """Returns (answer_text, model_used). Raises AdvisoryError if no
    provider is configured or every configured provider failed."""
    condition = _friendly_name(label, crop)
    system = _build_system_prompt(crop, condition, language)
    turn_content = _build_turn_content(crop, condition, question)
    messages = _build_messages(history or [], turn_content)

    errors = []
    if config.ANTHROPIC_API_KEY:
        try:
            return await _ask_claude(system, messages), "claude"
        except Exception as e:  # noqa: BLE001
            errors.append(f"claude: {e}")

    if config.GOOGLE_API_KEY:
        try:
            return await _ask_gemini(system, messages), "gemini"
        except Exception as e:  # noqa: BLE001
            errors.append(f"gemini: {e}")

    if not errors:
        raise AdvisoryError(
            "No LLM provider is configured. Set ANTHROPIC_API_KEY and/or "
            "GOOGLE_API_KEY in the backend environment."
        )
    raise AdvisoryError("; ".join(errors))
