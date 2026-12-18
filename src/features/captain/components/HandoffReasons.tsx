"use client";

import { useOverview } from "../hooks/useOverview";
import { OverviewCard } from "./OverviewCard";
import { CHART_COLORS } from "./SplitBar";

// Why Captain handed conversations to the team — biggest first, one color
export function HandoffReasons() {
  const { handoffReasons, handedOff } = useOverview();
  const max = Math.max(1, ...handoffReasons.map((r) => r.value));

  return (
    <OverviewCard title="Handoff reasons">
      <ul className="space-y-2">
        {handoffReasons.map((reason) => (
          <li key={reason.label} className="grid grid-cols-[9.5rem_1fr] items-center gap-3" title={`${reason.label}: ${reason.value}`}>
            <span className="text-[12px] text-theme-text-secondary truncate">{reason.label}</span>
            <span className="flex items-center gap-2 min-w-0">
              <span className={`h-3 rounded-r-[4px] ${CHART_COLORS.blue}`} style={{ width: `${(reason.value / max) * 65}%`, minWidth: reason.value ? 3 : 0 }} />
              <span className="text-[12px] font-semibold text-theme-text-primary tabular-nums whitespace-nowrap">
                {reason.value} <span className="font-normal text-theme-text-muted">({handedOff ? Math.round((reason.value / handedOff) * 100) : 0}%)</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </OverviewCard>
  );
}
