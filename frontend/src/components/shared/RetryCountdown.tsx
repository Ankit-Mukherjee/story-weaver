"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface RetryCountdownProps { seconds: number; onComplete: () => void; onDismiss: () => void; }

export default function RetryCountdown({ seconds, onComplete, onDismiss }: RetryCountdownProps) {
  const [remaining, setRemaining] = useState(Math.min(seconds, 60));
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (remaining <= 0) { setDone(true); return; }
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-3 px-5 py-3 rounded-full glass-card shadow-2xl">
          <span className="text-amber-400 text-sm">⏳</span>
          {done ? (
            <>
              <span className="text-[#f5e6e0] text-[13px]">Ready to try again!</span>
              <button onClick={onComplete} className="px-4 py-1.5 rounded-full bg-[#e74c3c] text-white text-[12px] font-medium hover:bg-[#c0392b] transition cursor-pointer">Retry</button>
            </>
          ) : (
            <>
              <span className="text-[#a08882] text-[13px]">Rate limit — please wait</span>
              <motion.span key={remaining} initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-amber-400 font-mono font-bold text-[13px] min-w-[24px] text-center">{remaining}s</motion.span>
            </>
          )}
          <button onClick={onDismiss} className="text-white/20 hover:text-white/40 text-sm ml-1 cursor-pointer">✕</button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
