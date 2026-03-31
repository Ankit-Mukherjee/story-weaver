import { StorySegment, Genre } from "@/lib/types";

export function buildMarkdown(title: string, genre: Genre, segments: StorySegment[]): string {
  const lines: string[] = [];
  lines.push(`# ${title}`);
  lines.push(`**Genre:** ${genre}\n`);
  lines.push("---\n");

  for (const seg of segments) {
    if (seg.role === "ai") {
      lines.push(seg.text);
      lines.push("");
    } else if (seg.role === "user" && seg.segment_type === "narration") {
      lines.push(seg.text);
      lines.push("");
    }
  }

  lines.push("---");
  lines.push("*Generated with Story Weaver*");
  return lines.join("\n");
}

export function downloadMarkdown(title: string, genre: Genre, segments: StorySegment[]) {
  const md = buildMarkdown(title, genre, segments);
  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.replace(/[^a-zA-Z0-9]/g, "_")}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
