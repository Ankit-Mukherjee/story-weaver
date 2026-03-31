import { StorySegment, Character, Genre } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class RateLimitError extends Error {
  retryAfter: number;
  constructor(retryAfter: number) {
    super("Rate limit reached");
    this.retryAfter = retryAfter;
  }
}

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
  }
}

async function callApi<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (res.status === 429) {
    const data = await res.json().catch(() => ({ detail: {} }));
    const retryAfter = data.detail?.retry_after ?? 60;
    throw new RateLimitError(retryAfter);
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.detail?.error ?? "Something went wrong. Please try again.");
  }

  return res.json();
}

export interface StartStoryResponse {
  opening: string;
  characters: Character[];
}

export interface ContinueStoryResponse {
  continuation: string;
  characters: Character[];
}

export interface GenerateChoicesResponse {
  choices: string[];
}

export interface GenreRemixResponse {
  remixed_text: string;
  characters: Character[];
}

export function startStory(title: string, genre: Genre, hook: string, temperature: number) {
  return callApi<StartStoryResponse>("/api/story/start", { title, genre, hook, temperature });
}

export function continueStory(
  title: string,
  genre: Genre,
  segments: StorySegment[],
  userInput: string,
  temperature: number
) {
  return callApi<ContinueStoryResponse>("/api/story/continue", {
    title,
    genre,
    segments,
    user_input: userInput,
    temperature,
  });
}

export function generateChoices(title: string, genre: Genre, segments: StorySegment[], temperature: number) {
  return callApi<GenerateChoicesResponse>("/api/story/choices", { title, genre, segments, temperature });
}

export function genreRemix(
  title: string,
  originalGenre: Genre,
  newGenre: Genre,
  segments: StorySegment[],
  temperature: number
) {
  return callApi<GenreRemixResponse>("/api/story/remix", {
    title,
    original_genre: originalGenre,
    new_genre: newGenre,
    segments,
    temperature,
  });
}
