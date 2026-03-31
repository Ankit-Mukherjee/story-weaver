"use client";

import { motion } from "framer-motion";

interface ChoiceCardProps { label: string; text: string; isSelected: boolean; onClick: () => void; index: number; }

export default function ChoiceCard({ label, text, isSelected, onClick, index }: ChoiceCardProps) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.12, duration: 0.35, type: "spring", stiffness: 300, damping: 25 }}
      whileHover={{ scale: 1.03, y: -3 }}
      whileTap={{ scale: 0.98 }}
      className={`relative text-left p-5 rounded-xl transition-all duration-200 cursor-pointer glass-card ${
        isSelected ? "!border-[#e74c3c]/40 !bg-[#e74c3c]/[0.08] shadow-[0_4px_20px_rgba(231,76,60,0.12)]" : "glass-card-hover"
      }`}
    >
      <span className={`block text-xl font-light mb-1.5 ${isSelected ? "text-[#e74c3c]" : "text-white/20"}`}>{label}</span>
      <p className={`text-[13px] leading-relaxed ${isSelected ? "text-[#f5e6e0]" : "text-[#a08882]"}`}>{text}</p>
    </motion.button>
  );
}
