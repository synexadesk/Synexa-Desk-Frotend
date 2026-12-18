"use client";

import { ChartCard } from "@/features/comment-review/components/ChartCard";
import { useCaptainAssistants } from "@/features/captain/hooks/useCaptain";
import { useBuckets } from "../hooks/useReportFilters";
import { demoInt, downloadCsv } from "../demo";
import { ReportToolbar } from "./ReportToolbar";
import { StatTiles } from "./StatTiles";
import { ColumnChart } from "./ColumnChart";

// Reports → Bot: what Captain handled, solved on its own, and handed to the team
export function BotReport() {
  const labels = useBuckets();
  const { assistants } = useCaptainAssistants();
  const handled = labels.map((l, i) => demoInt(`bot-h-${l}-${i}`, 6, 30));
  const handedOver = handled.map((h, i) => Math.round(h * demoInt(`bot-ho-${i}`, 15, 40) / 100));
  const resolved = handled.map((h, i) => h - handedOver[i] - demoInt(`bot-p-${i}`, 0, 2));
  const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);

  return (
    <div className="space-y-4">
      <ReportToolbar onDownload={() => downloadCsv("bot-report.csv", labels.map((l, i) => ({ date: l, handled: handled[i], solved_by_captain: resolved[i], handed_over: handedOver[i] })))} />
      <StatTiles
        items={[
          { label: "Handled by Captain", value: sum(handled) },
          { label: "Solved by Captain", value: sum(resolved) },
          { label: "Handed to the team", value: sum(handedOver) },
          { label: "Resolution rate", value: `${Math.round((sum(resolved) / Math.max(1, sum(handled))) * 100)}%` },
        ]}
      />
      <ChartCard title="Captain over time" subtitle="Demo data">
        <ColumnChart
          labels={labels}
          series={[
            { name: "Solved by Captain", color: "blue", values: resolved },
            { name: "Handed to the team", color: "orange", values: handedOver },
          ]}
        />
      </ChartCard>
      <ChartCard title="By assistant">
        <ul className="divide-y divide-theme-border-subtle text-[12.5px]">
          {assistants.map((a, i) => {
            const share = i === 0 ? 0.65 : 0.35 / Math.max(1, assistants.length - 1);
            return (
              <li key={a.id} className="flex items-center gap-3 py-2">
                <span className="flex-1 font-medium text-theme-text-primary">{a.name}</span>
                <span className="text-theme-text-secondary tabular-nums">{Math.round(sum(handled) * share)} handled</span>
                <span className="w-24 text-right text-theme-text-secondary tabular-nums">{Math.round(sum(resolved) * share)} solved</span>
              </li>
            );
          })}
        </ul>
      </ChartCard>
    </div>
  );
}
