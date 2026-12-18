import { create } from "zustand";

// Date range + grouping shared by every report page (kept while you move between reports)
export type RangeId = "today" | "7" | "30" | "90" | "custom";
export type Grouping = "day" | "week" | "month";

export const RANGES: { id: RangeId; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7", label: "Last 7 days" },
  { id: "30", label: "Last 30 days" },
  { id: "90", label: "Last 3 months" },
  { id: "custom", label: "Custom range" },
];

interface ReportFilters {
  range: RangeId;
  grouping: Grouping;
  from: string; // yyyy-mm-dd, for custom
  to: string;
  set: (changes: Partial<Omit<ReportFilters, "set">>) => void;
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export const useReportFilters = create<ReportFilters>((set) => ({
  range: "7",
  grouping: "day",
  from: isoDay(new Date(Date.now() - 13 * 86400000)),
  to: isoDay(new Date()),
  set: (changes) => set(changes),
}));

// Number of days in the chosen range (custom: from → to)
export function rangeDays(f: Pick<ReportFilters, "range" | "from" | "to">) {
  if (f.range === "today") return 1;
  if (f.range !== "custom") return Number(f.range);
  return Math.max(1, Math.round((new Date(f.to).getTime() - new Date(f.from).getTime()) / 86400000) + 1);
}

// Labels of the time buckets (days, weeks or months) in the range, oldest first, at most 31
export function useBuckets() {
  const filters = useReportFilters();
  const days = rangeDays(filters);
  const step = filters.grouping === "day" ? 1 : filters.grouping === "week" ? 7 : 30;
  const count = Math.min(31, Math.max(1, Math.ceil(days / step)));
  const end = filters.range === "custom" ? new Date(filters.to) : new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(end.getTime() - (count - 1 - i) * step * 86400000);
    return filters.grouping === "month" ? d.toLocaleDateString("en", { month: "short" }) : d.toLocaleDateString("en", { day: "numeric", month: "short" });
  });
}
