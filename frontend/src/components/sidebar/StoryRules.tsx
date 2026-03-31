"use client";

import { Genre, STORY_RULES } from "@/lib/types";

export default function StoryRules({ genre }: { genre: Genre }) {
  const rules = STORY_RULES[genre];
  return (
    <div>
      <label className="block text-[10px] font-semibold uppercase tracking-widest text-[#a08882] mb-2">Story Rules</label>
      <ul className="space-y-1.5">
        {[...rules, "Third person past tense", "Maintain consistency"].map((rule) => (
          <li key={rule} className="text-[11px] text-[#8a7068] flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-[#e74c3c]/40 flex-shrink-0" />
            {rule}
          </li>
        ))}
      </ul>
    </div>
  );
}
