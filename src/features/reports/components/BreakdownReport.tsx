"use client";

import { useState } from "react";
import { ChartCard } from "@/features/comment-review/components/ChartCard";
import { RankedBars } from "@/features/comment-review/components/RankedBars";
import { downloadCsv } from "../demo";
import { useBreakdownReport } from "../hooks/useReports";
import { ReportToolbar } from "./ReportToolbar";
import { minutesText, ReportStatus } from "./ReportStatus";

// The page → what the backend groups by, and the column title
const KINDS = {
  agents: { by: "agent", title: "Agent" },
  labels: { by: "label", title: "Label" },
  inbox: { by: "inbox", title: "Inbox" },
  team: { by: "team", title: "Team" },
} as const;
const METRICS = {
  tickets: "Tickets",
  resolved: "Solved",
  first_response: "Avg first response",
  resolution_time: "Avg resolution time",
} as const;
type Metric = keyof typeof METRICS;

// Reports → Agents / Labels / Inbox / Team: the same metrics, one row per agent, label, inbox or team (from the backend)
export function BreakdownReport({ kind }: { kind: keyof typeof KINDS }) {
  const { data: rows, isLoading, error } = useBreakdownReport(KINDS[kind].by);
  const [metric, setMetric] = useState<Metric>("tickets");
  const isTime = metric === "first_response" || metric === "resolution_time";
  const title = KINDS[kind].title;

  return (
    <div className="space-y-4">
      <ReportToolbar
        showGrouping={false}
        filter={{ label: "Chart metric", value: metric, onChange: (v) => setMetric(v as Metric), options: Object.entries(METRICS).map(([value, label]) => ({ value, label })) }}
        onDownload={() =>
          rows &&
          downloadCsv(
            `${kind}-report.csv`,
            rows.map((r) => ({ [title.toLowerCase()]: r.name, tickets: r.tickets, solved: r.resolved, first_response_minutes: r.first_response ?? "", resolution_minutes: r.resolution_time ?? "" })),
          )
        }
      />
      {!rows ? (
        <ReportStatus isLoading={isLoading} error={error} />
      ) : (
        <>
          <ChartCard title={`${METRICS[metric]} by ${title.toLowerCase()}`} subtitle={isTime ? "Shorter is better" : undefined}>
            <RankedBars
              rows={rows
                .filter((r) => r[metric] != null)
                .map((r) => ({ label: isTime ? `${r.name} (${minutesText(r[metric])})` : r.name, value: r[metric] ?? 0 }))}
            />
          </ChartCard>

          <div className="rounded-xl border border-theme-border-rim bg-theme-card overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-theme-text-dim border-b border-theme-border-subtle">
                  <th className="px-3 py-2 font-semibold">{title}</th>
                  <th className="px-3 py-2 font-semibold text-right">Tickets</th>
                  <th className="px-3 py-2 font-semibold text-right">Solved</th>
                  <th className="px-3 py-2 font-semibold text-right">Avg first response</th>
                  <th className="px-3 py-2 font-semibold text-right">Avg resolution time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border-subtle">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-medium text-theme-text-primary">{r.name}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-theme-text-secondary">{r.tickets}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-theme-text-secondary">{r.resolved}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-theme-text-secondary">{minutesText(r.first_response)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-theme-text-secondary">{minutesText(r.resolution_time)}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-theme-text-dim">
                      Nothing here yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
