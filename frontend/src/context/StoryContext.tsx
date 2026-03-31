"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { Genre, StorySegment, Character } from "@/lib/types";
import * as api from "@/lib/api";

interface StoryState {
  title: string;
  genre: Genre;
  hook: string;
  segments: StorySegment[];
  characters: Character[];
  temperature: number;
  isLoading: boolean;
  isAnimating: boolean;
  choices: string[] | null;
  selectedChoice: number | null;
  pendingUserInput: string | null;
  error: string | null;
  retryAfter: number | null;
}

interface StoryActions {
  setSetupData: (title: string, genre: Genre, hook: string) => void;
  startStory: (title?: string, genre?: Genre, hook?: string) => Promise<boolean>;
  addUserInput: (text: string) => void;
  continueStory: (userInput: string) => Promise<void>;
  generateChoices: (userInput?: string) => Promise<void>;
  selectChoice: (index: number) => void;
  confirmChoice: () => Promise<void>;
  undoLastAI: () => void;
  doGenreRemix: (newGenre: Genre) => Promise<void>;
  setTemperature: (value: number) => void;
  resetStory: () => void;
  finishAnimating: () => void;
  clearError: () => void;
  clearChoices: () => void;
}

const StoryContext = createContext<(StoryState & StoryActions) | null>(null);

const initialState: StoryState = {
  title: "",
  genre: "Fantasy",
  hook: "",
  segments: [],
  characters: [],
  temperature: 0.7,
  isLoading: false,
  isAnimating: false,
  choices: null,
  selectedChoice: null,
  pendingUserInput: null,
  error: null,
  retryAfter: null,
};

function makeSegment(role: "user" | "ai", text: string, type: StorySegment["segment_type"] = "narration"): StorySegment {
  return { role, text, segment_type: type, timestamp: new Date().toISOString() };
}

export function StoryProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoryState>(initialState);
  const lastFailedAction = useRef<(() => Promise<unknown>) | null>(null);

  const handleRateLimitError = useCallback((e: api.RateLimitError, retryFn: () => Promise<unknown>) => {
    lastFailedAction.current = retryFn;
    setState((s) => ({ ...s, isLoading: false, retryAfter: e.retryAfter, error: null }));
  }, []);

  const handleApiError = useCallback((e: unknown) => {
    const message = e instanceof api.ApiError ? e.message : "An unexpected error occurred.";
    setState((s) => ({ ...s, isLoading: false, error: message }));
  }, []);

  const setSetupData = useCallback((title: string, genre: Genre, hook: string) => {
    setState((s) => ({ ...s, title, genre, hook }));
  }, []);

  const startStory = useCallback(async (overrideTitle?: string, overrideGenre?: Genre, overrideHook?: string): Promise<boolean> => {
    const title = overrideTitle ?? state.title;
    const genre = overrideGenre ?? state.genre;
    const hook = overrideHook ?? state.hook;

    if (!title || !hook) {
      setState((s) => ({ ...s, error: "Please fill in the title and scene." }));
      return false;
    }

    setState((s) => ({ ...s, title, genre, hook, isLoading: true, error: null }));
    try {
      const res = await api.startStory(title, genre, hook, state.temperature);
      setState((s) => ({
        ...s,
        segments: [makeSegment("ai", res.opening, "opening")],
        characters: res.characters,
        isLoading: false,
        isAnimating: true,
      }));
      return true;
    } catch (e) {
      if (e instanceof api.RateLimitError) {
        handleRateLimitError(e, () => startStory(title, genre, hook));
      } else {
        handleApiError(e);
      }
      return false;
    }
  }, [state.title, state.genre, state.hook, state.temperature, handleRateLimitError, handleApiError]);

  const addUserInput = useCallback((text: string) => {
    setState((s) => ({ ...s, segments: [...s.segments, makeSegment("user", text)] }));
  }, []);

  const continueStory = useCallback(
    async (userInput: string) => {
      setState((s) => ({ ...s, isLoading: true, error: null, choices: null, selectedChoice: null }));

      const updatedSegments = userInput
        ? [...state.segments, makeSegment("user", userInput)]
        : state.segments;
      setState((s) => ({ ...s, segments: updatedSegments }));

      try {
        const res = await api.continueStory(state.title, state.genre, state.segments, userInput, state.temperature);
        setState((s) => ({
          ...s,
          segments: [...updatedSegments, makeSegment("ai", res.continuation)],
          characters: res.characters.length > 0 ? res.characters : s.characters,
          isLoading: false,
          isAnimating: true,
        }));
      } catch (e) {
        if (e instanceof api.RateLimitError) {
          handleRateLimitError(e, () => continueStory(userInput));
        } else {
          handleApiError(e);
        }
      }
    },
    [state.title, state.genre, state.segments, state.temperature, handleRateLimitError, handleApiError]
  );

  const generateChoices = useCallback(async (userInput?: string) => {
    setState((s) => ({ ...s, isLoading: true, error: null }));

    const segmentsToSend = userInput
      ? [...state.segments, makeSegment("user", userInput)]
      : state.segments;

    try {
      const res = await api.generateChoices(state.title, state.genre, segmentsToSend, state.temperature);
      setState((s) => ({
        ...s,
        choices: res.choices,
        selectedChoice: null,
        pendingUserInput: userInput || null,
        isLoading: false,
      }));
    } catch (e) {
      if (e instanceof api.RateLimitError) {
        handleRateLimitError(e, () => generateChoices(userInput));
      } else {
        handleApiError(e);
      }
    }
  }, [state.title, state.genre, state.segments, state.temperature, handleRateLimitError, handleApiError]);

  const selectChoice = useCallback((index: number) => {
    setState((s) => ({ ...s, selectedChoice: index }));
  }, []);

  const confirmChoice = useCallback(async () => {
    if (state.selectedChoice === null || !state.choices) return;

    const choiceText = state.choices[state.selectedChoice];
    const pending = state.pendingUserInput;
    setState((s) => ({ ...s, isLoading: true, choices: null, selectedChoice: null, pendingUserInput: null }));

    const newSegments: StorySegment[] = [];
    if (pending) newSegments.push(makeSegment("user", pending));
    newSegments.push(makeSegment("user", choiceText, "choice_selected"));

    const updatedSegments = [...state.segments, ...newSegments];
    setState((s) => ({ ...s, segments: updatedSegments }));

    try {
      const res = await api.continueStory(state.title, state.genre, updatedSegments, choiceText, state.temperature);
      setState((s) => ({
        ...s,
        segments: [...updatedSegments, makeSegment("ai", res.continuation)],
        characters: res.characters.length > 0 ? res.characters : s.characters,
        isLoading: false,
        isAnimating: true,
      }));
    } catch (e) {
      if (e instanceof api.RateLimitError) {
        handleRateLimitError(e, confirmChoice);
      } else {
        handleApiError(e);
      }
    }
  }, [state.selectedChoice, state.choices, state.segments, state.title, state.genre, state.temperature, state.pendingUserInput, handleRateLimitError, handleApiError]);

  const undoLastAI = useCallback(() => {
    setState((s) => {
      const newSegments = [...s.segments];
      for (let i = newSegments.length - 1; i >= 0; i--) {
        if (newSegments[i].role === "ai") {
          newSegments.splice(i, 1);
          break;
        }
      }
      return { ...s, segments: newSegments, choices: null, selectedChoice: null };
    });
  }, []);

  const doGenreRemix = useCallback(
    async (newGenre: Genre) => {
      setState((s) => ({ ...s, isLoading: true, error: null }));
      try {
        const res = await api.genreRemix(state.title, state.genre, newGenre, state.segments, state.temperature);
        setState((s) => {
          const newSegments = [...s.segments];
          for (let i = newSegments.length - 1; i >= 0; i--) {
            if (newSegments[i].role === "ai") {
              newSegments[i] = { ...newSegments[i], text: res.remixed_text, segment_type: "remix" };
              break;
            }
          }
          return {
            ...s,
            segments: newSegments,
            characters: res.characters.length > 0 ? res.characters : s.characters,
            isLoading: false,
            isAnimating: true,
          };
        });
      } catch (e) {
        if (e instanceof api.RateLimitError) {
          handleRateLimitError(e, () => doGenreRemix(newGenre));
        } else {
          handleApiError(e);
        }
      }
    },
    [state.title, state.genre, state.segments, state.temperature, handleRateLimitError, handleApiError]
  );

  const setTemperature = useCallback((value: number) => setState((s) => ({ ...s, temperature: value })), []);
  const resetStory = useCallback(() => setState(initialState), []);
  const finishAnimating = useCallback(() => setState((s) => ({ ...s, isAnimating: false })), []);
  const clearError = useCallback(() => setState((s) => ({ ...s, error: null, retryAfter: null })), []);
  const clearChoices = useCallback(() => setState((s) => ({ ...s, choices: null, selectedChoice: null, pendingUserInput: null })), []);

  return (
    <StoryContext.Provider
      value={{
        ...state, setSetupData, startStory, addUserInput, continueStory, generateChoices,
        selectChoice, confirmChoice, undoLastAI, doGenreRemix, setTemperature, resetStory,
        finishAnimating, clearError, clearChoices,
      }}
    >
      {children}
    </StoryContext.Provider>
  );
}

export function useStory() {
  const ctx = useContext(StoryContext);
  if (!ctx) throw new Error("useStory must be used within StoryProvider");
  return ctx;
}
