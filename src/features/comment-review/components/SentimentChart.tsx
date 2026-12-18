"use client";

import { useAllComments } from "../hooks/useComments";
import { countBy } from "../lib/analytics";
import { ChartCard } from "./ChartCard";

// Negative (red) → Neutral (grey) → Positive (blue). Colors checked with the dataviz palette validator.
const PARTS = [
  { key: "negative", label: "Negative", color: "bg-[#e34948] dark:bg-[#e66767]" },
  { key: "neutral", label: "Neutral", color: "bg-[#a1a1aa] dark:bg-[#71717a]" },
  { key: "positive", label: "Positive", color: "bg-[#2a78d6] dark:bg-[#3987e5]" },
];

// One thin bar split by sentiment, with the numbers listed under it
export function SentimentChart() {
  const { data: comments = [] } = useAllComments();
  const counts = countBy(comments, (c) => c.ai.sentiment);
  const total = Math.max(1, comments.length);

  return (
    <ChartCard title="Sentiment" subtitle="How people feel in their comments">
      <div className="flex gap-[2px] h-2" role="img" aria-label={PARTS.map((p) => `${p.label} ${counts[p.key] ?? 0}`).join(", ")}>
        {PARTS.map((part) =>
          counts[part.key] ? (
            <div
              key={part.key}
              title={`${part.label}: ${counts[part.key]}`}
              className={`h-full rounded-full ${part.color}`}
              style={{ width: `${(counts[part.key] / total) * 100}%` }}
            />
          ) : null
        )}
      </div>

      <ul className="space-y-1.5">
        {PARTS.map((part) => {
          const count = counts[part.key] ?? 0;
          return (
            <li key={part.key} className="flex items-center gap-2 text-[11.5px]">
              <span className={`w-2.5 h-2.5 rounded-sm ${part.color}`} />
              <span className="text-theme-text-secondary">{part.label}</span>
              <span className="ml-auto font-semibold text-theme-text-primary tabular-nums">{count}</span>
              <span className="w-10 text-right text-theme-text-muted tabular-nums">{Math.round((count / total) * 100)}%</span>
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}
