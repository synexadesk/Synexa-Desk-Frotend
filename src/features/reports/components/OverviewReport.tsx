"use client";

import { ChartCard } from "@/features/comment-review/components/ChartCard";
import { RankedBars } from "@/features/comment-review/components/RankedBars";
import { useOverviewReport } from "../hooks/useReports";
import { ReportStatus } from "./ReportStatus";
import { StatTiles } from "./StatTiles";
import { TrafficHeatmap } from "./TrafficHeatmap";

// Reports → Overview: live numbers right now (checked again every minute)
export function OverviewReport() {
  const { data, isLoading, error } = useOverviewReport();
  if (!data) return <ReportStatus isLoading={isLoading} error={error} />;

  const perAgent = data.open_per_agent.map((a) => ({ label: a.name, value: a.tickets }));
  if (data.open_with_ai) perAgent.push({ label: "AI Agent", value: data.open_with_ai });

  return (
    <div className="space-y-4">
      <StatTiles
        items={[
          { label: "Open", value: data.open, note: "New + Open" },
          { label: "Unattended", value: data.unattended, note: "Customer waiting for a reply" },
          { label: "Unassigned", value: data.unassigned },
          { label: "Pending", value: data.pending },
        ]}
      />
      <StatTiles
        items={[
          { label: "Agents online", value: data.agents.online },
          { label: "Agents busy", value: data.agents.busy },
          { label: "Agents offline", value: data.agents.offline },
          { label: "Total agents", value: data.agents.total },
        ]}
      />
      <ChartCard title="Ticket traffic" subtitle="New tickets by hour and weekday, last 7 days">
        <TrafficHeatmap cells={data.heatmap} />
      </ChartCard>
      <ChartCard title="Open tickets per agent right now">
        {perAgent.length ? <RankedBars rows={perAgent} /> : <p className="text-[12.5px] text-theme-text-muted">No open tickets are assigned.</p>}
      </ChartCard>
    </div>
  );
}
