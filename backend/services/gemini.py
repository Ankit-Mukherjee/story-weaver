import json
import re
import google.generativeai as genai
from google.api_core import exceptions as google_exceptions

from config import settings
from utils.rate_limit import GeminiRateLimitError, GeminiError
from models.schemas import Character

genai.configure(api_key=settings.gemini_api_key)


def generate_text(system_prompt: str, user_prompt: str, temperature: float = 0.7, max_tokens: int = 2048) -> str:
    model = genai.GenerativeModel(
        model_name="gemini-2.5-flash",
        system_instruction=system_prompt,
        generation_config=genai.GenerationConfig(
            temperature=temperature,
            max_output_tokens=max_tokens,
        ),
    )
    try:
        response = model.generate_content(user_prompt)
        if not response.text:
            raise GeminiError("The AI could not generate content. Try adjusting your input.")
        return response.text.strip()
    except google_exceptions.ResourceExhausted as e:
        retry_after = _parse_retry_delay(e)
        raise GeminiRateLimitError(retry_after) from e
    except google_exceptions.InvalidArgument as e:
        raise GeminiError(f"Invalid request: {e}") from e
    except google_exceptions.GoogleAPIError as e:
        raise GeminiError(f"AI service error: {e}") from e
    except Exception as e:
        if "block" in str(e).lower() or "safety" in str(e).lower():
            raise GeminiError("The AI couldn't generate that content. Try adjusting your input.") from e
        raise GeminiError(f"Connection to AI service failed: {e}") from e


def _parse_retry_delay(e: google_exceptions.ResourceExhausted) -> int:
    """Extract retry delay from Gemini's rate limit error response."""
    if hasattr(e, "details") and e.details:
        for detail in e.details:
            if hasattr(detail, "retry_delay") and hasattr(detail.retry_delay, "seconds"):
                parsed = int(detail.retry_delay.seconds)
                if 1 <= parsed <= 300:
                    return parsed

    retry_match = re.search(r"retry in (\d+)", str(e), re.IGNORECASE)
    if retry_match:
        parsed = int(retry_match.group(1))
        if 1 <= parsed <= 300:
            return parsed

    return 30


def _clean_story_text(text: str) -> str:
    """Clean escape artifacts and normalize whitespace in story text."""
    text = text.replace("\\n", "\n").replace("\\t", " ")
    text = re.sub(r"\\([A-Z])", r"\1", text)
    text = re.sub(r"  +", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _extract_characters(data: dict) -> list[Character]:
    """Extract character list from parsed JSON data."""
    return [
        Character(
            name=c["name"],
            description=c.get("description", ""),
            first_appearance=c.get("first_appearance", 0),
        )
        for c in data.get("characters", [])
        if isinstance(c, dict) and "name" in c
    ]


def parse_story_response(raw: str) -> tuple[str, list[Character]]:
    """Parse JSON response containing story text and characters.

    Uses multiple fallback strategies to handle malformed or truncated JSON.
    """
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        data = json.loads(cleaned)
        if isinstance(data, dict) and "story" in data:
            return _clean_story_text(data["story"]), _extract_characters(data)
    except json.JSONDecodeError:
        pass

    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group())
            if "story" in data:
                return _clean_story_text(data["story"]), _extract_characters(data)
        except json.JSONDecodeError:
            pass

    story_match = re.search(r'"story"\s*:\s*"(.*?)(?:"\s*,\s*"characters"|$)', cleaned, re.DOTALL)
    if story_match:
        story_text = story_match.group(1)
        story_text = story_text.replace('\\"', '"').replace('\\\\', '\\')
        return _clean_story_text(story_text), []

    text = cleaned
    text = re.sub(r'^\s*\{\s*"story"\s*:\s*"', "", text)
    text = re.sub(r'"\s*,?\s*"characters"\s*:\s*\[.*$', "", text, flags=re.DOTALL)
    text = re.sub(r'"\s*\}\s*$', "", text)
    return _clean_story_text(text), []


def generate_story_with_characters(
    system_prompt: str, user_prompt: str, temperature: float = 0.7
) -> tuple[str, list[Character]]:
    """Generate story text and extract characters in a single API call."""
    raw = generate_text(system_prompt, user_prompt, temperature)
    return parse_story_response(raw)
