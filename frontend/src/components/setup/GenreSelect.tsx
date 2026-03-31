"use client";

import { motion } from "framer-motion";
import { Genre, GENRES, GENRE_CONFIG } from "@/lib/types";

interface GenreSelectProps {
  value: Genre;
  onChange: (genre: Genre) => void;
}

export default function GenreSelect({ value, onChange }: GenreSelectProps) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-widest text-[#a08882] mb-3">
        Genre
      </label>
      <div className="flex flex-wrap gap-2.5">
        {GENRES.map((genre) => {
          const config = GENRE_CONFIG[genre];
          const isSelected = value === genre;
          return (
            <motion.button
              key={genre}
              type="button"
              onClick={() => onChange(genre)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 border cursor-pointer"
              style={{
                backgroundColor: isSelected ? config.color : "transparent",
                borderColor: isSelected ? config.color : "rgba(255,255,255,0.1)",
                color: isSelected ? "white" : "#a08882",
                boxShadow: isSelected ? `0 4px 20px ${config.color}40` : "none",
              }}
            >
              {genre}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
