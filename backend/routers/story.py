import json
import re

from fastapi import APIRouter, HTTPException

from models.schemas import (
    StartStoryRequest, StartStoryResponse,
    ContinueStoryRequest, ContinueStoryResponse,
    GenerateChoicesRequest, GenerateChoicesResponse,
    GenreRemixRequest, GenreRemixResponse,
)
from services.gemini import generate_text, generate_story_with_characters
from services.prompts import (
    SYSTEM_PROMPT,
    opening_prompt, continue_prompt, choices_prompt, remix_prompt,
)
from utils.rate_limit import GeminiRateLimitError, GeminiError

router = APIRouter(prefix="/api/story", tags=["story"])


def _handle_error(e: Exception):
    if isinstance(e, GeminiRateLimitError):
        raise HTTPException(status_code=429, detail={"error": "Rate limit reached. Please wait.", "retry_after": e.retry_after})
    raise HTTPException(status_code=502, detail={"error": str(e)})


@router.post("/start", response_model=StartStoryResponse)
def start_story(req: StartStoryRequest):
    try:
        prompt = opening_prompt(req.genre, req.title, req.hook)
        opening, characters = generate_story_with_characters(SYSTEM_PROMPT, prompt, req.temperature)
        return StartStoryResponse(opening=opening, characters=characters)
    except (GeminiRateLimitError, GeminiError) as e:
        _handle_error(e)


@router.post("/continue", response_model=ContinueStoryResponse)
def continue_story(req: ContinueStoryRequest):
    try:
        prompt = continue_prompt(req.genre, req.title, req.segments, req.user_input)
        continuation, characters = generate_story_with_characters(SYSTEM_PROMPT, prompt, req.temperature)
        return ContinueStoryResponse(continuation=continuation, characters=characters)
    except (GeminiRateLimitError, GeminiError) as e:
        _handle_error(e)


@router.post("/choices", response_model=GenerateChoicesResponse)
def generate_choices(req: GenerateChoicesRequest):
    try:
        prompt = choices_prompt(req.genre, req.title, req.segments)
        raw = generate_text(SYSTEM_PROMPT, prompt, req.temperature)

        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
            cleaned = re.sub(r"\s*```$", "", cleaned)

        try:
            choices = json.loads(cleaned)
        except json.JSONDecodeError:
            match = re.search(r"\[.*\]", cleaned, re.DOTALL)
            if match:
                choices = json.loads(match.group())
            else:
                lines = [line.strip() for line in raw.split("\n") if line.strip()]
                choices = [re.sub(r"^\d+[\.\)]\s*", "", line) for line in lines[:3]]

        if not isinstance(choices, list) or len(choices) < 3:
            raise GeminiError("AI did not generate valid choices. Please try again.")

        return GenerateChoicesResponse(choices=choices[:3])
    except (GeminiRateLimitError, GeminiError) as e:
        _handle_error(e)


@router.post("/remix", response_model=GenreRemixResponse)
def genre_remix(req: GenreRemixRequest):
    try:
        prompt = remix_prompt(req.original_genre, req.new_genre, req.title, req.segments)
        remixed, characters = generate_story_with_characters(SYSTEM_PROMPT, prompt, req.temperature)
        return GenreRemixResponse(remixed_text=remixed, characters=characters)
    except (GeminiRateLimitError, GeminiError) as e:
        _handle_error(e)
