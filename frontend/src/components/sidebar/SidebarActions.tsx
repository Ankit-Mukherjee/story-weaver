"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useStory } from "@/context/StoryContext";
import { Genre, GENRES, GENRE_CONFIG } from "@/lib/types";
import { downloadMarkdown } from "@/utils/exportMarkdown";

export default function SidebarActions() {
  const router = useRouter();
  const { title, genre, segments, undoLastAI, doGenreRemix, resetStory, isLoading } = useStory();
  const [showRemixPicker, setShowRemixPicker] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  const hasAISegment = segments.some((s) => s.role === "ai");
  const btnClass = "w-full text-left px-3 py-2 rounded-lg text-[12px] text-[#8a7068] hover:text-[#e74c3c] hover:bg-white/[0.03] transition-all disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2 font-medium";

  return (
    <div className="space-y-0.5">
      <label className="block text-[10px] font-semibold uppercase tracking-widest text-[#a08882] mb-1.5">Actions</label>

      <div className="relative">
        <button onClick={() => setShowRemixPicker(!showRemixPicker)} disabled={!hasAISegment || isLoading} className={btnClass}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Genre Remix
        </button>
        <AnimatePresence>
          {showRemixPicker && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute bottom-full left-0 right-0 mb-1 p-1.5 rounded-lg bg-[#2a1515] border border-white/10 shadow-xl z-10">
              {GENRES.filter((g) => g !== genre).map((g) => (
                <button key={g} onClick={() => { setShowRemixPicker(false); doGenreRemix(g); }} className="w-full text-left px-2 py-1.5 rounded text-[11px] hover:bg-white/[0.05] transition-colors cursor-pointer" style={{ color: GENRE_CONFIG[g].color }}>
                  {GENRE_CONFIG[g].emoji} {g}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button onClick={undoLastAI} disabled={!hasAISegment || isLoading} className={btnClass}>
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a5 5 0 015 5v2M3 10l4-4m-4 4l4 4" /></svg>
        Undo Last Turn
      </button>

      <button onClick={() => { downloadMarkdown(title, genre, segments); setExportDone(true); setTimeout(() => setExportDone(false), 2000); }} disabled={segments.length === 0} className={btnClass}>
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        {exportDone ? "✓ Downloaded!" : "Export Story"}
      </button>

      <div className="pt-2 mt-1 border-t border-white/[0.06]">
        <button onClick={() => { resetStory(); router.push("/"); }} className={btnClass}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          New Story
        </button>
      </div>
    </div>
  );
}
