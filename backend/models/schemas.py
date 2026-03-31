from pydantic import BaseModel, Field
from typing import Literal

Genre = Literal["Fantasy", "Sci-Fi", "Mystery", "Romance", "Horror", "Comedy"]


class StorySegment(BaseModel):
    role: Literal["user", "ai"]
    text: str
    segment_type: Literal["narration", "choice_selected", "opening", "remix"] = "narration"
    timestamp: str = ""


class Character(BaseModel):
    name: str
    description: str
    first_appearance: int = 0


# --- Requests ---


class StartStoryRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    genre: Genre
    hook: str = Field(..., min_length=10, max_length=2000)
    temperature: float = Field(0.7, ge=0.0, le=2.0)


class ContinueStoryRequest(BaseModel):
    title: str
    genre: Genre
    segments: list[StorySegment]
    user_input: str = ""
    temperature: float = Field(0.7, ge=0.0, le=2.0)


class GenerateChoicesRequest(BaseModel):
    title: str
    genre: Genre
    segments: list[StorySegment]
    temperature: float = Field(0.7, ge=0.0, le=2.0)


class GenreRemixRequest(BaseModel):
    title: str
    original_genre: Genre
    new_genre: Genre
    segments: list[StorySegment]
    temperature: float = Field(0.7, ge=0.0, le=2.0)


# --- Responses ---


class StartStoryResponse(BaseModel):
    opening: str
    characters: list[Character]


class ContinueStoryResponse(BaseModel):
    continuation: str
    characters: list[Character]


class GenerateChoicesResponse(BaseModel):
    choices: list[str]


class GenreRemixResponse(BaseModel):
    remixed_text: str
    characters: list[Character]
