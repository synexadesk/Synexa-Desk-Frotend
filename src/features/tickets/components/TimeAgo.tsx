"use client";

import { formatRelativeTime } from "@/lib/format";
import { useNow } from "../hooks/useNow";

// Shows "5m ago", "2h ago" ... and keeps it up to date
export function TimeAgo({ date, className = "" }: { date: string; className?: string }) {
  const now = useNow();
  if (!now) return null;

  return <span className={className}>{formatRelativeTime(date, now)}</span>;
}
