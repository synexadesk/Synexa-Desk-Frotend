"use client";

// Reports ↔ backend (administrators, or a custom role with "See reports")
//   GET /reports/overview                                   right now
//   GET /reports/conversations?from=&to=&group_by=          totals + one point per day / week / month
//   GET /reports/breakdown?by=agent|label|inbox|team&from=&to=
//   GET /reports/csat?from=&to=
//   GET /reports/sla?from=&to=
//   GET /reports/kpis?from=&to=                             15 KPIs + AI accuracy
// The date range comes from the report toolbar (useReportFilters). Times are in minutes.

import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { useReportFilters } from "./useReportFilters";

// ---------- What the backend sends ----------

export interface OverviewData {
  open: number;
  unattended: number;
  unassigned: number;
  pending: number;
  open_with_ai: number;
  agents: { online: number; busy: number; offline: number; total: number };
  open_per_agent: { name: string; tickets: number }[];
  heatmap: { weekday: number; hour: number; tickets: number }[]; // weekday 0 = Sunday
}

export interface SeriesPoint {
  bucket: string; // "2026-12-06" (the first day of the day / week / month)
  tickets: number;
  incoming: number;
  outgoing: number;
  resolved: number;
  first_response: number | null;
  resolution_time: number | null;
}

export interface ConversationsData {
  totals: Omit<SeriesPoint, "bucket">;
  series: SeriesPoint[];
}

export interface BreakdownRow {
  id: string;
  name: string;
  tickets: number;
  resolved: number;
  first_response: number | null;
  resolution_time: number | null;
}

export interface CsatData {
  responses: number;
  surveys_sent: number;
  response_rate: number | null; // %
  average: number | null; // 1-5
  satisfaction: number | null; // % rated 4 or 5
  ratings: { rating: number; count: number }[];
  per_agent: { name: string; responses: number; average: number }[];
  latest: { ticket_id: string; ticket_number: number; contact_name: string | null; agent_name: string | null; rating: number; comment: string | null; created_at: string }[];
}

interface HitRate {
  met: number;
  missed: number;
  waiting: number;
  hit_rate: number | null; // %
}

export interface SlaData extends HitRate {
  total: number;
  per_policy: (HitRate & { name: string })[];
  per_target: (HitRate & { target: "first_response" | "next_response" | "resolution" })[];
  missed_list: { ticket_id: string; ticket_number: number; policy: string | null; target: string; due_at: string; missed_at: string; assignee: string | null }[];
}

// ---------- The date range ----------

const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The toolbar's range as two days, e.g. "Last 7 days" → from 6 days ago to today */
export function useRangeDays() {
  const { range, from, to, grouping } = useReportFilters();
  if (range === "custom") return { from, to, grouping };
  const days = range === "today" ? 1 : Number(range);
  return { from: day(new Date(Date.now() - (days - 1) * 86_400_000)), to: day(new Date()), grouping };
}

// ---------- The reports ----------

export function useOverviewReport() {
  return useQuery({ queryKey: ["reports", "overview"], queryFn: () => apiRequest<OverviewData>("/reports/overview"), refetchInterval: 60_000 });
}

export function useConversationsReport() {
  const { from, to, grouping } = useRangeDays();
  return useQuery({
    queryKey: ["reports", "conversations", from, to, grouping],
    queryFn: () => apiRequest<ConversationsData>(`/reports/conversations?from=${from}&to=${to}&group_by=${grouping}`),
  });
}

export function useBreakdownReport(by: "agent" | "label" | "inbox" | "team") {
  const { from, to } = useRangeDays();
  return useQuery({
    queryKey: ["reports", "breakdown", by, from, to],
    queryFn: () => apiRequest<BreakdownRow[]>(`/reports/breakdown?by=${by}&from=${from}&to=${to}`),
  });
}

export function useCsatReport() {
  const { from, to } = useRangeDays();
  return useQuery({ queryKey: ["reports", "csat", from, to], queryFn: () => apiRequest<CsatData>(`/reports/csat?from=${from}&to=${to}`) });
}

export interface Kpi {
  key: string;
  label: string;
  value: number | null; // null = nothing to measure in this period
  unit: "count" | "minutes" | "percent" | "rating";
  note: string;
}

export function useKpiReport() {
  const { from, to } = useRangeDays();
  return useQuery({ queryKey: ["reports", "kpis", from, to], queryFn: () => apiRequest<{ operations: Kpi[]; head_of_cs: Kpi[] }>(`/reports/kpis?from=${from}&to=${to}`) });
}

export function useSlaReport() {
  const { from, to } = useRangeDays();
  return useQuery({ queryKey: ["reports", "sla", from, to], queryFn: () => apiRequest<SlaData>(`/reports/sla?from=${from}&to=${to}`) });
}
