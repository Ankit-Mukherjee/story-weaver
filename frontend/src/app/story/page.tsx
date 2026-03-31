"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import PageTransition from "@/components/shared/PageTransition";
import Sidebar from "@/components/sidebar/Sidebar";
import StoryDisplay from "@/components/story/StoryDisplay";
import ChoiceCards from "@/components/story/ChoiceCards";
import UserInput from "@/components/story/UserInput";
import RetryCountdown from "@/components/shared/RetryCountdown";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useStory } from "@/context/StoryContext";

export default function StoryPage() {
  const router = useRouter();
  const { segments, retryAfter, clearError, isLoading, error } = useStory();

  useEffect(() => {
    if (segments.length === 0) router.push("/");
  }, [segments.length, router]);

  if (segments.length === 0) return null;

  return (
    <PageTransition>
      <div className="flex min-h-screen bg-[#1a0a0a]">
        {retryAfter && <RetryCountdown seconds={retryAfter} onComplete={clearError} onDismiss={clearError} />}

        <Sidebar />

        <div className="flex-1 flex flex-col h-screen main-glow">
          {error && (
            <div className="sticky top-0 z-40 px-6 pt-4">
              <div className="max-w-[720px] mx-auto">
                <div className="flex items-center justify-between px-5 py-3.5 rounded-xl glass-card text-red-300 text-sm">
                  <span>{error}</span>
                  <button onClick={clearError} className="text-red-400/60 hover:text-red-300 ml-3 cursor-pointer font-bold">✕</button>
                </div>
              </div>
            </div>
          )}

          <StoryDisplay />
          {isLoading && <LoadingSpinner />}
          <ChoiceCards />
          <UserInput />
        </div>
      </div>
    </PageTransition>
  );
}
