"""The two AI jobs: categorize one complaint, and find root causes for a category."""
from app.services import llm

CATEGORIES = ["Product Quality", "Delivery", "Website/App", "Pricing", "Customer Support", "Sizing"]

CATEGORIZE_PROMPT = f"""You classify customer complaints. Reply with ONLY JSON:
{{"category": one of {CATEGORIES}, "root_cause": "a short phrase (max 8 words) naming the underlying problem"}}"""

INSIGHT_PROMPT = """You are a business analyst. You get customer complaints from ONE category.
Find the root causes. Reply with ONLY JSON:
{"summary": "2 sentences on what is going wrong",
 "root_causes": [{"cause": "short phrase", "count": number of complaints showing it}],
 "recommendation": "one concrete action the founder should take first"}
Give 2-4 root causes, most common first."""


async def categorize(text: str) -> dict:
    result = await llm.chat_json(CATEGORIZE_PROMPT, text)
    if result.get("category") not in CATEGORIES or not result.get("root_cause"):
        raise llm.LLMError("The AI returned an unexpected answer.")
    return result


async def find_root_causes(category: str, complaints: list[str]) -> dict:
    numbered = "\n".join(f"{i + 1}. {c}" for i, c in enumerate(complaints))
    return await llm.chat_json(INSIGHT_PROMPT, f"Category: {category}\n\n{numbered}")
