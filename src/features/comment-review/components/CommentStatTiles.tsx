"use client";

import { useAllComments } from "../hooks/useComments";
import { average, formatMinutes, minutesUntilReply } from "../lib/analytics";

// Row of headline numbers at the top of Analytics
export function CommentStatTiles() {
  const { data: comments = [] } = useAllComments();

  // Minutes until the AI / a human replied, only for comments they replied to
  const aiTimes = comments.map((c) => minutesUntilReply(c, "ai")).filter((m): m is number => m !== null);
  const humanTimes = comments.map((c) => minutesUntilReply(c, "agent")).filter((m): m is number => m !== null);
  const needsHuman = comments.filter((c) => c.status === "new" || c.status === "assigned").length;
  const aiShare = comments.length ? Math.round((aiTimes.length / comments.length) * 100) : 0;

  const tiles = [
    { label: "Total comments", value: String(comments.length) },
    { label: "Answered by AI", value: `${aiTimes.length}`, note: `${aiShare}% of all` },
    { label: "Answered by humans", value: `${humanTimes.length}` },
    { label: "Avg AI response time", value: formatMinutes(average(aiTimes)) },
    { label: "Avg human response time", value: formatMinutes(average(humanTimes)) },
    { label: "Needs human now", value: String(needsHuman) },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="p-3 rounded-xl bg-theme-card border border-theme-border-rim">
          <p className="text-[11px] text-theme-text-muted">{tile.label}</p>
          <p className="text-[22px] font-semibold text-theme-text-primary tabular-nums">{tile.value}</p>
          {tile.note && <p className="text-[10.5px] text-theme-text-dim">{tile.note}</p>}
        </div>
      ))}
    </div>
  );
}
