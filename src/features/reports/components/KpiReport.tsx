"use client";

import { downloadCsv } from "../demo";
import { useKpiReport, type Kpi } from "../hooks/useReports";
import { ReportToolbar } from "./ReportToolbar";
import { ReportStatus } from "./ReportStatus";
import { StatTiles } from "./StatTiles";

// 90 → "1h 30m", 3000 → "2d 2h"
function minutesText(total: number) {
  if (total < 60) return `${total}m`;
  if (total < 1440) return `${Math.floor(total / 60)}h ${total % 60}m`;
  return `${Math.floor(total / 1440)}d ${Math.floor((total % 1440) / 60)}h`;
}

function valueText(kpi: Kpi) {
  if (kpi.value == null) return "—";
  if (kpi.unit === "minutes") return minutesText(kpi.value);
  if (kpi.unit === "percent") return `${kpi.value}%`;
  return kpi.value;
}

const toTile = (kpi: Kpi) => ({ label: kpi.label, value: valueText(kpi), note: kpi.note });

// Reports → KPIs: 11 operations numbers + 4 for the Head of CS (AI accuracy from the audit labels), for a date range
export function KpiReport() {
  const { data, isLoading, error } = useKpiReport();

  return (
    <div className="space-y-4">
      <ReportToolbar
        showGrouping={false}
        onDownload={() =>
          data &&
          downloadCsv(
            "kpis.csv",
            [...data.operations, ...data.head_of_cs].map((k) => ({ kpi: k.label, value: k.value ?? "", unit: k.unit, note: k.note })),
          )
        }
      />
      {!data ? (
        <ReportStatus isLoading={isLoading} error={error} />
      ) : (
        <>
          <section className="space-y-2">
            <h2 className="text-[12px] font-semibold uppercase tracking-wide text-theme-text-muted">Operations</h2>
            <StatTiles items={data.operations.map(toTile)} />
          </section>
          <section className="space-y-2">
            <h2 className="text-[12px] font-semibold uppercase tracking-wide text-theme-text-muted">Head of CS (audit labels)</h2>
            <StatTiles items={data.head_of_cs.map(toTile)} />
          </section>
          <p className="text-[11.5px] text-theme-text-dim">
            Spam and non-support tickets are not counted. Times are medians, not averages. Production and delivery on-time, cancellation and refund rate need the Shopify orders and are not here yet.
          </p>
        </>
      )}
    </div>
  );
}
