"use client";

import { useOverview } from "../hooks/useOverview";
import { OverviewCard } from "./OverviewCard";
import { CHART_COLORS } from "./SplitBar";

// Columns per day: Handled vs Resolved by Captain (hover a column to see its number)
export function ResolutionTrend() {
  const { trend } = useOverview();
  const max = Math.max(1, ...trend.map((d) => d.handled));
  const totalHandled = trend.reduce((s, d) => s + d.handled, 0);
  const totalResolved = trend.reduce((s, d) => s + d.resolved, 0);

  const legend = (
    <div className="flex items-center gap-3 text-[11.5px] text-theme-text-secondary">
      <span className="flex items-center gap-1">
        <span className={`w-2.5 h-2.5 rounded-sm ${CHART_COLORS.blue}`} /> Handled
      </span>
      <span className="flex items-center gap-1">
        <span className={`w-2.5 h-2.5 rounded-sm ${CHART_COLORS.orange}`} /> Resolved by Captain
      </span>
    </div>
  );

  return (
    <OverviewCard title="Resolution trend" right={legend}>
      <p className="text-[12px] text-theme-text-muted">
        Resolution rate <b className="text-theme-text-primary">{Math.round((totalResolved / Math.max(1, totalHandled)) * 100)}%</b>
      </p>
      <div className="h-40 flex items-end justify-between gap-2 border-b border-theme-border-subtle" role="img" aria-label="Handled and Captain-resolved conversations per day">
        {trend.map((day) => (
          <div key={day.label} className="flex-1 h-full flex items-end justify-center gap-[2px]">
            <div title={`${day.label} · Handled: ${day.handled}`} className={`w-3 rounded-t-[4px] ${CHART_COLORS.blue} hover:opacity-80`} style={{ height: `${(day.handled / max) * 100}%` }} />
            <div title={`${day.label} · Resolved by Captain: ${day.resolved}`} className={`w-3 rounded-t-[4px] ${CHART_COLORS.orange} hover:opacity-80`} style={{ height: `${(day.resolved / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="flex justify-between gap-2">
        {trend.map((day) => (
          <span key={day.label} className="flex-1 text-center text-[10.5px] text-theme-text-muted">
            {day.label}
          </span>
        ))}
      </div>
    </OverviewCard>
  );
}
