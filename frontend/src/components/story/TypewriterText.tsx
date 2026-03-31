"use client";

import { useState, useEffect, useRef } from "react";

interface TypewriterTextProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  onTick?: () => void;
}

export default function TypewriterText({ text, speed = 15, onComplete, onTick }: TypewriterTextProps) {
  const [displayed, setDisplayed] = useState(0);
  const tickCounter = useRef(0);

  useEffect(() => {
    if (displayed >= text.length) { onComplete?.(); return; }
    const timer = setTimeout(() => {
      setDisplayed((d) => d + 1);
      // Scroll every 20 characters to keep up without being excessive
      tickCounter.current++;
      if (tickCounter.current % 20 === 0) {
        onTick?.();
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [displayed, text.length, speed, onComplete, onTick]);

  return (
    <span>
      {text.slice(0, displayed)}
      {displayed < text.length && <span className="inline-block w-0.5 h-4 bg-[#e74c3c] ml-0.5 animate-blink align-text-bottom" />}
    </span>
  );
}
