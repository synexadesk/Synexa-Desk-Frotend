import type { SocialComment } from "@/types";

/** Who answered the comment first (AI or a human) and how many minutes it took. null = no reply yet. */
export function firstReply(comment: SocialComment) {
  const reply = [...comment.thread]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .find((r) => r.kind !== "customer");
  if (!reply) return null;

  const minutes = (Date.parse(reply.createdAt) - Date.parse(comment.createdAt)) / 60000;
  return { by: reply.kind === "ai" ? ("ai" as const) : ("human" as const), minutes: Math.max(0, minutes) };
}

/** Minutes until the first AI reply (kind "ai") or first human reply (kind "agent"). null = never replied. */
export function minutesUntilReply(comment: SocialComment, kind: "ai" | "agent"): number | null {
  const times = comment.thread.filter((r) => r.kind === kind).map((r) => Date.parse(r.createdAt));
  if (times.length === 0) return null;
  return Math.max(0, (Math.min(...times) - Date.parse(comment.createdAt)) / 60000);
}

export function average(numbers: number[]): number | null {
  return numbers.length ? numbers.reduce((sum, n) => sum + n, 0) / numbers.length : null;
}

/** 4 → "4m", 95 → "1h 35m", null → "—" */
export function formatMinutes(minutes: number | null): string {
  if (minutes === null) return "—";
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))}m`;
  return `${Math.floor(minutes / 60)}h ${Math.round(minutes % 60)}m`;
}

/** Counts items per key, e.g. comments per platform */
export function countBy<T>(items: T[], getKey: (item: T) => string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const key = getKey(item);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}
