"use client";

import { useOverview } from "../hooks/useOverview";
import { OverviewCard } from "./OverviewCard";

// Customer ratings for Captain vs your team
export function CaptainCsat() {
  const d = useOverview();
  const tiles = [
    { label: "Captain-resolved conversations", value: d.csatCaptain, hint: "The average customer rating for conversations Captain resolved without help from your team." },
    { label: "Captain-assisted conversations", value: d.csatAssisted, hint: "The average customer rating when Captain helped before your team resolved the conversation." },
  ];

  return (
    <OverviewCard title="Captain CSAT">
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => {
          const diff = Math.round((tile.value - d.csatHumans) * 10) / 10;
          return (
            <div key={tile.label} className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle" title={tile.hint}>
              <p className="text-[11px] text-theme-text-muted">{tile.label}</p>
              <p className="text-[20px] font-semibold text-theme-text-primary tabular-nums">{tile.value} / 5</p>
              <p className="text-[11px] text-theme-text-muted">
                {diff >= 0 ? "+" : ""}
                {diff} vs humans
              </p>
            </div>
          );
        })}
      </div>
    </OverviewCard>
  );
}
