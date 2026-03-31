"use client";

import PageTransition from "@/components/shared/PageTransition";
import SetupForm from "@/components/setup/SetupForm";
import { useStory } from "@/context/StoryContext";
import RetryCountdown from "@/components/shared/RetryCountdown";

export default function Home() {
  const { retryAfter, startStory, clearError } = useStory();

  return (
    <PageTransition>
      <main className="flex-1 flex flex-col items-center justify-center min-h-screen px-4 py-16 main-glow">
        {retryAfter && (
          <RetryCountdown seconds={retryAfter} onComplete={() => { clearError(); startStory(); }} onDismiss={clearError} />
        )}

        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-semibold text-white tracking-tight mb-4">
            What story will you tell?
          </h1>
          <p className="text-lg text-[#a08882]">
            Write a prompt and we&apos;ll weave it into an immersive narrative together.
          </p>
        </div>

        <SetupForm />
      </main>
    </PageTransition>
  );
}
