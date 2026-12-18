"use client";

import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RANGES, useReportFilters, type Grouping, type RangeId } from "../hooks/useReportFilters";

interface ReportToolbarProps {
  onDownload?: () => void;
  filter?: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void };
  showGrouping?: boolean;
}

// One row above every report: date range, grouping, an optional filter, and Download CSV
export function ReportToolbar({ onDownload, filter, showGrouping = true }: ReportToolbarProps) {
  const { range, grouping, from, to, set } = useReportFilters();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={range} onChange={(e) => set({ range: e.target.value as RangeId })} aria-label="Date range" className="h-8">
        {RANGES.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </Select>
      {range === "custom" && (
        <>
          <Input type="date" value={from} max={to} onChange={(e) => set({ from: e.target.value })} aria-label="From" className="h-8 w-36" />
          <span className="text-[12px] text-theme-text-muted">to</span>
          <Input type="date" value={to} min={from} onChange={(e) => set({ to: e.target.value })} aria-label="To" className="h-8 w-36" />
        </>
      )}
      {showGrouping && (
        <Select value={grouping} onChange={(e) => set({ grouping: e.target.value as Grouping })} aria-label="Group by" className="h-8">
          <option value="day">By day</option>
          <option value="week">By week</option>
          <option value="month">By month</option>
        </Select>
      )}
      {filter && (
        <Select value={filter.value} onChange={(e) => filter.onChange(e.target.value)} aria-label={filter.label} className="h-8">
          {filter.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      )}
      {onDownload && (
        <Button variant="secondary" icon="download" className="ml-auto" onClick={onDownload}>
          Download CSV
        </Button>
      )}
    </div>
  );
}
