"use client";

import { useState } from "react";
import { CHART_COLORS } from "@/features/captain/components/SplitBar";

interface ColumnChartProps {
  labels: string[]; // one per time bucket
  series: { name: string; color: keyof typeof CHART_COLORS; values: number[] }[];
  format?: (value: number) => string;
}

// Columns over time. One series = no legend (the card title names it); 2+ series = a legend.
// Hover or focus a column for its number. "Show numbers" opens the same data as a table.
export function ColumnChart({ labels, series, format = String }: ColumnChartProps) {
  const [showTable, setShowTable] = useState(false);
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const every = Math.ceil(labels.length / 10); // don't crowd the axis labels

  return (
    <div className="space-y-2">
      {series.length > 1 && (
        <div className="flex items-center gap-3 text-[11.5px] text-theme-text-secondary">
          {series.map((s) => (
            <span key={s.name} className="flex items-center gap-1">
              <span className={`w-2.5 h-2.5 rounded-sm ${CHART_COLORS[s.color]}`} /> {s.name}
            </span>
          ))}
        </div>
      )}
      <div className="h-44 flex items-end gap-1 border-b border-theme-border-subtle" role="img" aria-label={series.map((s) => `${s.name}: ${s.values.map(format).join(", ")}`).join("; ")}>
        {labels.map((label, i) => (
          <div key={label + i} className="flex-1 h-full flex items-end justify-center gap-[2px]">
            {series.map((s) => (
              <div
                key={s.name}
                tabIndex={0}
                title={`${label} · ${s.name}: ${format(s.values[i])}`}
                className={`w-full max-w-4 rounded-t-[4px] ${CHART_COLORS[s.color]} hover:opacity-80 focus:opacity-80 focus:outline-none`}
                style={{ height: `${(s.values[i] / max) * 100}%`, minHeight: s.values[i] > 0 ? 2 : 0 }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex gap-1">
        {labels.map((label, i) => (
          <span key={label + i} className="flex-1 text-center text-[10px] text-theme-text-muted truncate">
            {i % every === 0 ? label : ""}
          </span>
        ))}
      </div>
      <button type="button" onClick={() => setShowTable(!showTable)} className="text-[11px] text-theme-text-muted underline cursor-pointer">
        {showTable ? "Hide numbers" : "Show numbers"}
      </button>
      {showTable && (
        <table className="w-full text-[11.5px]">
          <thead>
            <tr className="text-left text-theme-text-dim">
              <th className="py-1 font-semibold">Date</th>
              {series.map((s) => (
                <th key={s.name} className="py-1 font-semibold text-right">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-theme-border-subtle">
            {labels.map((label, i) => (
              <tr key={label + i}>
                <td className="py-1 text-theme-text-secondary">{label}</td>
                {series.map((s) => (
                  <td key={s.name} className="py-1 text-right tabular-nums text-theme-text-primary">
                    {format(s.values[i])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
