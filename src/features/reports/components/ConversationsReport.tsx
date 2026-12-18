"use client";

import { useState } from "react";
import { ChartCard } from "@/features/comment-review/components/ChartCard";
import { downloadCsv } from "../demo";
import { useConversationsReport, useRangeDays, type SeriesPoint } from "../hooks/useReports";
import { ReportToolbar } from "./ReportToolbar";
import { StatTiles } from "./StatTiles";
import { ColumnChart } from "./ColumnChart";
import { minutesText, ReportStatus } from "./ReportStatus";

const METRICS = {
  tickets: { label: "Tickets", isTime: false },
  incoming: { label: "Incoming messages", isTime: false },
  outgoing: { label: "Outgoing messages", isTime: false },
  resolved: { label: "Solved", isTime: false },
  first_response: { label: "First response time", isTime: true },
  resolution_time: { label: "Resolution time", isTime: true },
};
type Metric = keyof typeof METRICS;

// Reports → Conversations: totals and trends for every ticket metric (from the backend)
export function ConversationsReport() {
  const { data, isLoading, error } = useConversationsReport();
  const { grouping } = useRangeDays();
  const [metric, setMetric] = useState<Metric>("tickets");
  const m = METRICS[metric];

  // "2026-12-06" → "6 Dec" (or "Dec" per month)
  const label = (bucket: string) =>
    new Date(`${bucket}T00:00:00`).toLocaleDateString("en", grouping === "month" ? { month: "short" } : { day: "numeric", month: "short" });
  const valueOf = (p: SeriesPoint) => p[metric] ?? 0;
  const t = data?.totals;

  return (
    <div className="space-y-4">
      <ReportToolbar
        filter={{ label: "Metric", value: metric, onChange: (v) => setMetric(v as Metric), options: Object.entries(METRICS).map(([value, x]) => ({ value, label: x.label })) }}
        onDownload={() =>
          data &&
          downloadCsv(
            "conversations-report.csv",
            data.series.map((p) => ({
              date: p.bucket,
              tickets: p.tickets,
              incoming: p.incoming,
              outgoing: p.outgoing,
              solved: p.resolved,
              first_response_minutes: p.first_response ?? "",
              resolution_minutes: p.resolution_time ?? "",
            })),
          )
        }
      />
      {!data || !t ? (
        <ReportStatus isLoading={isLoading} error={error} />
      ) : (
        <>
          <StatTiles
            items={[
              { label: "Tickets", value: t.tickets },
              { label: "Incoming messages", value: t.incoming },
              { label: "Outgoing messages", value: t.outgoing },
              { label: "Solved", value: t.resolved },
              { label: "Avg first response", value: minutesText(t.first_response) },
              { label: "Avg resolution time", value: minutesText(t.resolution_time) },
              { label: "Reply rate", value: `${Math.round((t.outgoing / Math.max(1, t.incoming)) * 100)}%`, note: "Outgoing ÷ incoming" },
              { label: "Solved rate", value: `${Math.round((t.resolved / Math.max(1, t.tickets)) * 100)}%` },
            ]}
          />
          <ChartCard title={m.label} subtitle={m.isTime ? "Average per period" : "Per period"}>
            <ColumnChart
              labels={data.series.map((p) => label(p.bucket))}
              series={[{ name: m.label, color: "blue", values: data.series.map(valueOf) }]}
              format={m.isTime ? (v) => minutesText(v) : String}
            />
          </ChartCard>
        </>
      )}
    </div>
  );
}
