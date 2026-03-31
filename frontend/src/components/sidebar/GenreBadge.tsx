"use client";

import { Genre, GENRE_CONFIG } from "@/lib/types";

export default function GenreBadge({ genre }: { genre: Genre }) {
  const config = GENRE_CONFIG[genre];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider"
      style={{ backgroundColor: `${config.color}18`, color: config.color }}
    >
      {genre}
    </span>
  );
}
