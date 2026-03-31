"use client";

import { useStory } from "@/context/StoryContext";

function getLabel(value: number): string {
  if (value <= 0.3) return "Focused";
  if (value <= 0.7) return "Balanced";
  if (value <= 1.2) return "Creative";
  if (value <= 1.6) return "Adventurous";
  return "Wild";
}

export default function TemperatureSlider() {
  const { temperature, setTemperature } = useStory();
  return (
    <div>
      <label className="block text-[10px] font-semibold uppercase tracking-widest text-[#a08882] mb-3">Creativity</label>
      <input type="range" min={0} max={2} step={0.1} value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} className="w-full cursor-pointer" />
      <div className="flex justify-between mt-2">
        <span className="text-[10px] text-[#5a4a44]">Focused</span>
        <span className="text-[11px] text-[#e74c3c] font-semibold">{getLabel(temperature)}</span>
        <span className="text-[10px] text-[#5a4a44]">Wild</span>
      </div>
    </div>
  );
}
