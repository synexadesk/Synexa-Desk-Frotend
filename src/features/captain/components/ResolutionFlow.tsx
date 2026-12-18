"use client";

import { useOverview } from "../hooks/useOverview";
import { OverviewCard } from "./OverviewCard";
import { CHART_COLORS, SplitBar } from "./SplitBar";

// Handled → Resolved by Captain / Handed off / Closed with team, then what happened to Captain's resolutions
export function ResolutionFlow() {
  const d = useOverview();

  return (
    <OverviewCard title="Resolution flow" right={<span className="text-[11.5px] text-theme-text-muted">Handled: {d.handled}</span>}>
      <SplitBar
        parts={[
          { label: "Resolved by Captain", value: d.resolvedByCaptain, color: CHART_COLORS.blue },
          { label: "Handed off", value: d.handedOff, color: CHART_COLORS.orange },
          { label: "Closed with team", value: d.closedWithTeam, color: CHART_COLORS.aqua },
        ]}
      />
      <p className="pt-2 text-[11.5px] font-semibold text-theme-text-primary">Of the {d.resolvedByCaptain} resolved by Captain</p>
      <SplitBar
        parts={[
          { label: "Stayed closed", value: d.stayedClosed, color: CHART_COLORS.blue },
          { label: "Reopened in 7d", value: d.reopened, color: CHART_COLORS.orange },
        ]}
      />
    </OverviewCard>
  );
}
