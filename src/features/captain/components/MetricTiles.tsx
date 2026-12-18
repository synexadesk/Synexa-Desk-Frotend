"use client";

import { useOverview } from "../hooks/useOverview";
import { formatDuration } from "../lib/overview";

// Row of headline numbers (same metrics as Chatwoot's Captain overview)
export function MetricTiles() {
  const d = useOverview();
  const pct = (part: number, whole: number) => `${whole ? Math.round((part / whole) * 100) : 0}%`;

  const tiles = [
    { label: "Conversations handled", value: String(d.handled), hint: "Conversations where Captain replied to the customer or handed the conversation to your team." },
    { label: "Auto-resolution rate", value: pct(d.resolvedByCaptain, d.handled), hint: "The share of handled conversations Captain resolved without help from your team." },
    { label: "Handoff rate", value: pct(d.handedOff, d.handled), hint: "The share of handled conversations Captain passed to your team. Lower is better." },
    { label: "Saved in agent effort and time", value: formatDuration(d.timeSavedMinutes), hint: "Based on two minutes saved for each public Captain reply." },
    { label: "Captain resolutions remained closed", value: pct(d.stayedClosed, d.resolvedByCaptain), hint: "The share of Captain-resolved conversations that were still closed seven days later." },
    { label: "Median resolution time", value: formatDuration(d.medianResolutionMinutes), hint: "The typical time from when a conversation reached Captain until it was resolved." },
    { label: "Messages per conversation", value: String(d.messagesPerConversation), hint: "The average number of replies Captain sent in each conversation it handled." },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="p-3 rounded-xl bg-theme-card border border-theme-border-rim" title={tile.hint}>
          <p className="text-[11px] text-theme-text-muted">{tile.label}</p>
          <p className="mt-0.5 text-[22px] font-semibold text-theme-text-primary tabular-nums">{tile.value}</p>
        </div>
      ))}
    </div>
  );
}
