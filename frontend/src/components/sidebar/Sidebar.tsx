"use client";

import { useStory } from "@/context/StoryContext";
import GenreBadge from "./GenreBadge";
import StoryRules from "./StoryRules";
import TemperatureSlider from "./TemperatureSlider";
import CharacterTracker from "./CharacterTracker";
import SidebarActions from "./SidebarActions";

export default function Sidebar() {
  const { title, genre } = useStory();

  return (
    <aside className="w-[260px] flex-shrink-0 h-screen sticky top-0 border-r border-white/[0.06] bg-[#150808] overflow-y-auto story-scroll">
      <div className="p-5 space-y-5">
        <div>
          <h2 className="font-semibold text-base text-white mb-2">{title}</h2>
          <GenreBadge genre={genre} />
        </div>
        <div className="h-px bg-white/[0.06]" />
        <StoryRules genre={genre} />
        <div className="h-px bg-white/[0.06]" />
        <TemperatureSlider />
        <div className="h-px bg-white/[0.06]" />
        <CharacterTracker />
        <div className="h-px bg-white/[0.06]" />
        <SidebarActions />
      </div>
    </aside>
  );
}
