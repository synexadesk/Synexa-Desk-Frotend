// Scenario instructions mention tools as markdown links: [Handoff to Human](tool://handoff)

const TOOL_LINK = /\[([^\]]+)\]\(tool:\/\/([^)]+)\)/g;

/** "…[Handoff to Human](tool://handoff)…" → ["handoff"] */
export function toolIdsFromInstruction(instruction: string): string[] {
  return [...new Set([...instruction.matchAll(TOOL_LINK)].map((m) => m[2]))];
}

/** Splits text into plain parts and tool parts, so the tool parts can be shown as chips */
export function splitToolLinks(text: string): { text: string; toolId?: string }[] {
  const parts: { text: string; toolId?: string }[] = [];
  let last = 0;
  for (const match of text.matchAll(TOOL_LINK)) {
    if (match.index! > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ text: match[1], toolId: match[2] });
    last = match.index! + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

export const toolLink = (title: string, id: string) => `[${title}](tool://${id})`;
