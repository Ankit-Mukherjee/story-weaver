"use client";

import { useEffect, useRef, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { useStory } from "@/context/StoryContext";
import StorySegment from "./StorySegment";

export default function StoryDisplay() {
  const { title, segments, isAnimating, finishAnimating } = useStory();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, []);

  // Scroll when new segments appear
  useEffect(() => {
    scrollToBottom();
  }, [segments.length, scrollToBottom]);

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto px-10 md:px-20 py-10 story-scroll">
      <div className="max-w-[700px] mx-auto">
        <h1 className="text-2xl font-semibold text-white mb-6 pb-5 border-b border-white/[0.06]">
          {title}
        </h1>

        <AnimatePresence mode="sync">
          {segments.map((seg, i) => {
            const isLatestAI = seg.role === "ai" && i === segments.reduce((last, s, idx) => (s.role === "ai" ? idx : last), -1);
            return (
              <StorySegment
                key={`${seg.role}-${seg.timestamp}-${i}`}
                segment={seg}
                isLatestAI={isLatestAI}
                isAnimating={isAnimating}
                onAnimationComplete={isLatestAI ? finishAnimating : undefined}
                onTypewriterTick={isLatestAI && isAnimating ? scrollToBottom : undefined}
              />
            );
          })}
        </AnimatePresence>

        <div ref={bottomRef} className="h-44" />
      </div>
    </div>
  );
}
