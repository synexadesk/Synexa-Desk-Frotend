"use client";

// Shown while a report loads, or when it can't be shown (e.g. "Only administrators … can see reports")
export function ReportStatus({ isLoading, error }: { isLoading: boolean; error: Error | null }) {
  if (isLoading) return <p className="py-10 text-center text-[12.5px] text-theme-text-muted">Loading the report…</p>;
  if (error) return <p className="py-10 text-center text-[12.5px] text-rose-600 dark:text-rose-400">{error.message}</p>;
  return null;
}

// Minutes → "45m" / "3h 20m"; no data → "—"
export function minutesText(value: number | null | undefined) {
  if (value == null) return "—";
  if (value < 60) return `${value}m`;
  if (value < 1440) return `${Math.floor(value / 60)}h${value % 60 ? ` ${value % 60}m` : ""}`;
  return `${Math.floor(value / 1440)}d ${Math.floor((value % 1440) / 60)}h`;
}
