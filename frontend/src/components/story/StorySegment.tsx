"use client";

import { motion } from "framer-motion";
import { StorySegment as SegmentType } from "@/lib/types";
import TypewriterText from "./TypewriterText";

interface StorySegmentProps {
  segment: SegmentType;
  isLatestAI: boolean;
  isAnimating: boolean;
  onAnimationComplete?: () => void;
  onTypewriterTick?: () => void;
}

export default function StorySegment({ segment, isLatestAI, isAnimating, onAnimationComplete, onTypewriterTick }: StorySegmentProps) {
  const isUser = segment.role === "user";
  const shouldAnimate = isLatestAI && isAnimating;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="my-5"
    >
      {isUser ? (
        <div className="pl-4 border-l-2 border-[#e74c3c]/30 bg-[#e74c3c]/[0.04] rounded-r-lg py-2.5 pr-4">
          <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#e74c3c]/50 mb-0.5 block">You</span>
          <p className="font-serif text-[15px] leading-relaxed text-[#d4b5ae]">{segment.text}</p>
        </div>
      ) : (
        <div>
          <div className="font-serif text-[16px] leading-[1.9] text-[#e8d5cf]">
            {shouldAnimate ? <TypewriterText text={segment.text} onComplete={onAnimationComplete} onTick={onTypewriterTick} /> : segment.text}
          </div>
          {segment.segment_type === "remix" && (
            <span className="inline-block mt-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-[#e74c3c]/40">✦ remixed</span>
          )}
        </div>
      )}
    </motion.div>
  );
}
