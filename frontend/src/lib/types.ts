export type Genre = "Fantasy" | "Sci-Fi" | "Mystery" | "Romance" | "Horror" | "Comedy";

export interface StorySegment {
  role: "user" | "ai";
  text: string;
  segment_type: "narration" | "choice_selected" | "opening" | "remix";
  timestamp: string;
}

export interface Character {
  name: string;
  description: string;
  first_appearance: number;
}

// Genre metadata for UI styling
export const GENRE_CONFIG: Record<Genre, { emoji: string; color: string; bgColor: string }> = {
  Fantasy: { emoji: "", color: "#A855F7", bgColor: "rgba(168, 85, 247, 0.15)" },
  "Sci-Fi": { emoji: "", color: "#06B6D4", bgColor: "rgba(6, 182, 212, 0.15)" },
  Mystery: { emoji: "", color: "#10B981", bgColor: "rgba(16, 185, 129, 0.15)" },
  Romance: { emoji: "", color: "#F43F5E", bgColor: "rgba(244, 63, 94, 0.15)" },
  Horror: { emoji: "", color: "#EF4444", bgColor: "rgba(239, 68, 68, 0.15)" },
  Comedy: { emoji: "", color: "#F59E0B", bgColor: "rgba(245, 158, 11, 0.15)" },
};

export const GENRES: Genre[] = ["Fantasy", "Sci-Fi", "Mystery", "Romance", "Horror", "Comedy"];

export const STORY_RULES: Record<Genre, string[]> = {
  Fantasy: ["Rich world-building", "Magic follows rules", "Epic tone"],
  "Sci-Fi": ["Internal logic consistency", "Technology-driven plot", "Speculative tone"],
  Mystery: ["Plant clues naturally", "Build suspense", "Avoid premature reveals"],
  Romance: ["Character chemistry first", "Emotional depth", "Satisfying tension"],
  Horror: ["Atmosphere over gore", "Build dread slowly", "Psychological tension"],
  Comedy: ["Timing is everything", "Character-driven humor", "Witty dialogue"],
};
