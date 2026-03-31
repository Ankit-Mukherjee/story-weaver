"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useStory } from "@/context/StoryContext";

export default function UserInput() {
  const [text, setText] = useState("");
  const { addUserInput, continueStory, generateChoices, isLoading, isAnimating, choices, segments } = useStory();

  const disabled = isLoading || isAnimating;
  const hasChoices = choices !== null;
  const hasText = text.trim().length > 0;
  const isFirstTurn = segments.length <= 1;

  function handleAddToStory() { if (!hasText || disabled) return; addUserInput(text.trim()); setText(""); }
  async function handleContinue() { if (disabled) return; const input = text.trim(); setText(""); await continueStory(input); }
  async function handleChoices() { if (disabled) return; const input = hasText ? text.trim() : undefined; setText(""); await generateChoices(input); }
  function handleKeyDown(e: React.KeyboardEvent) { if (e.key === "Enter" && !e.shiftKey && hasText) { e.preventDefault(); handleAddToStory(); } }

  if (hasChoices) return null;

  return (
    <div className="sticky bottom-0 px-10 md:px-20 pb-6 pt-4 bg-gradient-to-t from-[#1a0a0a] via-[#1a0a0a]/95 to-transparent">
      <div className="max-w-[700px] mx-auto">
        {/* Helper text — shown on first turn, then fades away */}
        {isFirstTurn && (
          <motion.p
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] text-[#a08882]/60 text-center mb-2"
          >
            Write what happens next, or let the AI take over
          </motion.p>
        )}

        <div className="glass-card rounded-2xl p-5">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What happens next? Write your own continuation..."
            rows={2}
            disabled={disabled}
            className="w-full bg-transparent text-[#f5e6e0] placeholder:text-white/20 outline-none resize-none text-[15px] leading-relaxed disabled:opacity-50"
          />
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/[0.06]">
            {/* Add your own text */}
            <div className="flex flex-col items-center">
              <motion.button
                onClick={handleAddToStory}
                disabled={!hasText || disabled}
                whileHover={hasText && !disabled ? { y: -1 } : {}}
                whileTap={hasText && !disabled ? { scale: 0.97 } : {}}
                className="px-4 py-2 rounded-lg bg-white/[0.05] text-[#a08882] text-[12px] font-medium disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-1.5 hover:bg-white/[0.08] border border-white/[0.06]"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                Add Your Text
              </motion.button>
              <span className="text-[9px] text-[#5a4a44] mt-1">Just your words</span>
            </div>

            {/* Let AI continue */}
            <div className="flex flex-col items-center">
              <motion.button
                onClick={handleContinue}
                disabled={disabled}
                whileHover={!disabled ? { y: -1 } : {}}
                whileTap={!disabled ? { scale: 0.97 } : {}}
                className="px-5 py-2 rounded-lg bg-[#e74c3c] text-white text-[12px] font-medium disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_2px_12px_rgba(231,76,60,0.3)]"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                Continue with AI
              </motion.button>
              <span className="text-[9px] text-[#5a4a44] mt-1">{hasText ? "Adds your text + AI writes" : "AI writes the next part"}</span>
            </div>

            {/* Branch into choices */}
            <div className="flex flex-col items-center">
              <motion.button
                onClick={handleChoices}
                disabled={disabled}
                whileHover={!disabled ? { y: -1 } : {}}
                whileTap={!disabled ? { scale: 0.97 } : {}}
                className="px-4 py-2 rounded-lg border border-[#e74c3c]/30 text-[#e74c3c] text-[12px] font-medium disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-1.5 hover:bg-[#e74c3c]/[0.06]"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                Give Me Choices
              </motion.button>
              <span className="text-[9px] text-[#5a4a44] mt-1">Pick from 3 paths</span>
            </div>

            {isLoading && <span className="text-[12px] text-[#e74c3c]/60 italic ml-auto animate-pulse font-serif">Weaving...</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
