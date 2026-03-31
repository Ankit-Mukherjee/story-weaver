"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useStory } from "@/context/StoryContext";
import ChoiceCard from "./ChoiceCard";

export default function ChoiceCards() {
  const { choices, selectedChoice, selectChoice, confirmChoice, clearChoices, isLoading } = useStory();
  if (!choices) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="px-10 md:px-20 pb-4">
        <div className="max-w-[700px] mx-auto">
          <p className="text-center text-[#a08882] font-serif italic text-base mb-4">Choose your path...</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {choices.map((choice, i) => (
              <ChoiceCard key={i} label={["A", "B", "C"][i]} text={choice} isSelected={selectedChoice === i} onClick={() => selectChoice(i)} index={i} />
            ))}
          </div>
          <div className="flex items-center justify-center gap-4 mt-4">
            <motion.button onClick={confirmChoice} disabled={selectedChoice === null || isLoading} whileHover={selectedChoice !== null ? { scale: 1.02 } : {}} whileTap={selectedChoice !== null ? { scale: 0.98 } : {}}
              className="px-6 py-2.5 rounded-full bg-[#e74c3c] text-white text-[13px] font-medium disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer shadow-[0_4px_20px_rgba(231,76,60,0.3)]">
              Continue with this choice
            </motion.button>
            <button onClick={clearChoices} className="text-[13px] text-[#a08882] hover:text-[#f5e6e0] transition-colors cursor-pointer">Cancel</button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
