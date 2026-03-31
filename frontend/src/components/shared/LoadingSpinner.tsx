"use client";

import { motion } from "framer-motion";

export default function LoadingSpinner({ message = "Weaving the story..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div key={i} className="w-2 h-2 rounded-full bg-[#e74c3c]" animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }} />
        ))}
      </div>
      <p className="text-[13px] text-[#a08882] italic font-serif">{message}</p>
    </div>
  );
}
