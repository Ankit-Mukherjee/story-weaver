"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useStory } from "@/context/StoryContext";

export default function CharacterTracker() {
  const { characters } = useStory();
  return (
    <div>
      <label className="block text-[10px] font-semibold uppercase tracking-widest text-[#a08882] mb-2 flex items-center gap-1.5">
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
        Characters
      </label>
      <div className="space-y-2 max-h-[220px] overflow-y-auto story-scroll">
        <AnimatePresence mode="popLayout">
          {characters.length === 0 ? (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-[#5a4a44] italic py-1">Characters will appear as the story unfolds</motion.p>
          ) : (
            characters.map((char) => (
              <motion.div key={char.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.25 }} className="p-2.5 rounded-lg bg-white/[0.05] border border-white/[0.1]">
                <p className="text-xs text-white font-medium">{char.name}</p>
                <p className="text-[11px] text-[#8a7068] mt-0.5 line-clamp-2">{char.description}</p>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
