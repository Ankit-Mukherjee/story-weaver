import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Lora } from "next/font/google";
import { StoryProvider } from "@/context/StoryContext";
import { cn } from "@/lib/utils";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });

export const metadata: Metadata = {
  title: "Story Weaver — AI Collaborative Storytelling",
  description: "Craft stories together with AI.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn("h-full antialiased dark", geist.variable, lora.variable)}>
      <body className="min-h-full flex flex-col bg-[#1a0a0a] text-[#f5e6e0]">
        <StoryProvider>{children}</StoryProvider>
      </body>
    </html>
  );
}
