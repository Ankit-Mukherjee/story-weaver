"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useStory } from "@/context/StoryContext";
import GenreSelect from "./GenreSelect";
import { Genre } from "@/lib/types";

export default function SetupForm() {
  const router = useRouter();
  const { setSetupData, startStory, isLoading, error, retryAfter } = useStory();
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState<Genre>("Fantasy");
  const [hook, setHook] = useState("");

  const isValid = title.trim().length > 0 && hook.trim().length >= 10;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || isLoading) return;
    const success = await startStory(title.trim(), genre, hook.trim());
    if (success) router.push("/story");
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* Title Input — minimal, inline */}
      <div className="mb-6">
        <label className="block text-xs font-medium uppercase tracking-widest text-[#a08882] mb-2">
          Story Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="The Lost Kingdom"
          className="w-full bg-transparent border-b border-white/10 focus:border-[#e74c3c] text-white text-xl py-3 outline-none transition-colors duration-300 placeholder:text-white/20"
        />
      </div>

      {/* Genre */}
      <div className="mb-8">
        <GenreSelect value={genre} onChange={setGenre} />
      </div>

      {/* Hook — glassmorphic textarea card */}
      <div className="glass-card rounded-2xl p-6 mb-6 relative">
        <textarea
          value={hook}
          onChange={(e) => setHook(e.target.value)}
          placeholder='Write your idea... for example: "A detective wakes up in a city where everyone has forgotten yesterday"'
          rows={5}
          className="w-full bg-transparent text-[#f5e6e0] outline-none resize-none text-base leading-relaxed placeholder:text-white/25"
        />
        {hook.length > 0 && hook.length < 10 && (
          <p className="text-xs text-amber-400 mt-1">At least 10 characters needed</p>
        )}

        {/* Submit button inside the card like the reference */}
        <div className="flex justify-end mt-3">
          <motion.button
            type="submit"
            disabled={!isValid || isLoading}
            whileHover={isValid && !isLoading ? { scale: 1.03 } : {}}
            whileTap={isValid && !isLoading ? { scale: 0.97 } : {}}
            className="px-6 py-2.5 rounded-full text-white font-medium text-sm transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed bg-[#e74c3c] hover:bg-[#c0392b] cursor-pointer shadow-[0_4px_20px_rgba(231,76,60,0.3)] flex items-center gap-2"
          >
            {isLoading ? (
              <span className="animate-pulse">Weaving...</span>
            ) : (
              <>
                <span>↑</span> Begin Your Story
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Error Display */}
      {error && !retryAfter && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-300 text-sm glass-card rounded-xl p-4 border-red-500/20"
        >
          {error}
        </motion.div>
      )}

      {/* Example cards like the reference */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
        {[
          { title: "Medieval Quest", desc: "A knight discovers they can speak to dragons" },
          { title: "Time Loop Mystery", desc: "A detective relives the same murder every night" },
          { title: "Last Ship Out", desc: "The final colony ship leaves Earth — but something's aboard" },
        ].map((example) => (
          <motion.button
            key={example.title}
            type="button"
            onClick={() => {
              setTitle(example.title);
              setHook(example.desc);
            }}
            whileHover={{ scale: 1.02, y: -2 }}
            className="glass-card glass-card-hover rounded-xl p-4 text-left cursor-pointer transition-all duration-200"
          >
            <p className="text-sm font-medium text-white mb-1">{example.title}</p>
            <p className="text-xs text-[#a08882] leading-relaxed">{example.desc}</p>
          </motion.button>
        ))}
      </div>
    </motion.form>
  );
}
