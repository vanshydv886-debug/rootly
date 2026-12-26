"""Generic LLM client: send a prompt, get a JSON object back. Knows nothing about complaints."""
import json

import httpx

from app import config


class LLMError(Exception):
    pass


async def chat_json(system: str, user: str) -> dict:
    if not config.GROQ_API_KEY:
        raise LLMError("GROQ_API_KEY is not set on the server.")

    payload = {
        "model": config.GROQ_MODEL,
        "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
        "response_format": {"type": "json_object"},
        "temperature": 0.2,
    }
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            res = await client.post(
                f"{config.LLM_BASE_URL}/chat/completions",
                json=payload,
                headers={"Authorization": f"Bearer {config.GROQ_API_KEY}"},
            )
            res.raise_for_status()
        return json.loads(res.json()["choices"][0]["message"]["content"])
    except (httpx.HTTPError, KeyError, ValueError) as e:
        raise LLMError("The AI provider failed. Try again.") from e
