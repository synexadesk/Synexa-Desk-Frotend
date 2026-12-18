"use client";

import { ChartCard } from "@/features/comment-review/components/ChartCard";
import { SplitBar, CHART_COLORS } from "@/features/captain/components/SplitBar";
import { downloadCsv } from "../demo";
import { useSlaReport } from "../hooks/useReports";
import { ReportToolbar } from "./ReportToolbar";
import { ReportStatus } from "./ReportStatus";
import { StatTiles } from "./StatTiles";

const TARGET_NAMES = { first_response: "First response", next_response: "Next response", resolution: "Resolution" } as const;

// Reports → SLA: targets (Settings → SLA) that were due in the period, met or missed (from the backend)
export function SlaReport() {
  const { data, isLoading, error } = useSlaReport();

  return (
    <div className="space-y-4">
      <ReportToolbar
        showGrouping={false}
        onDownload={() =>
          data &&
          downloadCsv(
            "sla-report.csv",
            data.per_policy.map((p) => ({ policy: p.name, met: p.met, missed: p.missed, still_running: p.waiting, hit_rate_percent: p.hit_rate ?? "" })),
          )
        }
      />
      {!data ? (
        <ReportStatus isLoading={isLoading} error={error} />
      ) : (
        <>
          <StatTiles
            items={[
              { label: "SLA targets due", value: data.total },
              { label: "Hit rate", value: data.hit_rate == null ? "—" : `${data.hit_rate}%`, note: "Met ÷ (met + missed)" },
              { label: "Missed", value: data.missed },
              { label: "Still running", value: data.waiting },
            ]}
          />
          <ChartCard title="By target">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.per_target.map((t) => (
                <div key={t.target} className="space-y-1">
                  <p className="text-[12px] font-medium text-theme-text-primary">{TARGET_NAMES[t.target]}</p>
                  <SplitBar
                    parts={[
                      { label: "Met", value: t.met, color: CHART_COLORS.blue },
                      { label: "Missed", value: t.missed, color: CHART_COLORS.orange },
                    ]}
                  />
                </div>
              ))}
            </div>
          </ChartCard>
          {data.per_policy.map((p) => (
            <ChartCard key={p.name} title={p.name} subtitle={`${p.met + p.missed + p.waiting} targets · hit rate ${p.hit_rate == null ? "—" : `${p.hit_rate}%`}`}>
              <SplitBar
                parts={[
                  { label: "Met", value: p.met, color: CHART_COLORS.blue },
                  { label: "Missed", value: p.missed, color: CHART_COLORS.orange },
                ]}
              />
            </ChartCard>
          ))}
          {data.missed_list.length > 0 && (
            <ChartCard title="Missed targets">
              <ul className="space-y-1 text-[12.5px]">
                {data.missed_list.slice(0, 30).map((e) => (
                  <li key={`${e.ticket_id}-${e.target}`} className="text-theme-text-primary">
                    <span className="font-mono text-theme-text-muted">#{e.ticket_number}</span> {TARGET_NAMES[e.target as keyof typeof TARGET_NAMES] ?? e.target}
                    <span className="text-theme-text-muted">
                      {" "}
                      · {e.policy ?? "Deleted policy"} · {e.assignee ?? "Unassigned"} · due {new Date(e.due_at).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </li>
                ))}
              </ul>
            </ChartCard>
          )}
        </>
      )}
    </div>
  );
}
