"use client";

import { formatTimeLeft } from "@/lib/format";
import { useNow } from "../hooks/useNow";

// Shows how long until the first reply is due, red when overdue
export function SlaTimer({ dueAt }: { dueAt: string }) {
  const now = useNow();
  if (!now) return null;

  const overdue = new Date(dueAt) < now;

  return (
    <span
      className={`flex items-center gap-0.5 font-mono text-[10px] ${
        overdue ? "text-rose-500 font-semibold" : "text-theme-text-muted"
      }`}
    >
      <span className="material-symbols-outlined text-[12px]">timer</span>
      {formatTimeLeft(dueAt, now)}
    </span>
  );
}
