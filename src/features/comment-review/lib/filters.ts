// Filter <-> URLSearchParams, shared by the client (api.ts) and the route handler.

import type { CommentFilters, CommentIntent, CommentPlatform, CommentSentiment, CommentStatus } from "@/types";
import { DEFAULT_FILTERS, INTENT_ORDER, PLATFORM_ORDER, SENTIMENT_ORDER, STATUS_ORDER } from "../constants";

export function filtersToSearchParams(f: CommentFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.platforms.length) p.set("platforms", f.platforms.join(","));
  if (f.statuses.length) p.set("statuses", f.statuses.join(","));
  if (f.intents.length) p.set("intents", f.intents.join(","));
  if (f.sentiments.length) p.set("sentiments", f.sentiments.join(","));
  if (f.confidenceMin > 0) p.set("confidenceMin", String(f.confidenceMin));
  if (f.confidenceMax < 100) p.set("confidenceMax", String(f.confidenceMax));
  if (f.postId) p.set("postId", f.postId);
  if (f.campaign) p.set("campaign", f.campaign);
  if (f.assignee) p.set("assignee", f.assignee);
  if (f.search.trim()) p.set("search", f.search.trim());
  if (f.dateFrom) p.set("dateFrom", f.dateFrom);
  if (f.dateTo) p.set("dateTo", f.dateTo);
  return p;
}

function list<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) return [];
  return raw.split(",").filter((v): v is T => (allowed as readonly string[]).includes(v));
}

function clampPercent(raw: string | null, fallback: number) {
  const n = Number(raw);
  return raw === null || Number.isNaN(n) ? fallback : Math.max(0, Math.min(100, n));
}

export function searchParamsToFilters(p: URLSearchParams): CommentFilters {
  return {
    ...DEFAULT_FILTERS,
    platforms: list<CommentPlatform>(p.get("platforms"), PLATFORM_ORDER),
    statuses: list<CommentStatus>(p.get("statuses"), STATUS_ORDER),
    intents: list<CommentIntent>(p.get("intents"), INTENT_ORDER),
    sentiments: list<CommentSentiment>(p.get("sentiments"), SENTIMENT_ORDER),
    confidenceMin: clampPercent(p.get("confidenceMin"), 0),
    confidenceMax: clampPercent(p.get("confidenceMax"), 100),
    postId: p.get("postId"),
    campaign: p.get("campaign"),
    assignee: p.get("assignee"),
    search: p.get("search") ?? "",
    dateFrom: p.get("dateFrom"),
    dateTo: p.get("dateTo"),
  };
}

export function countActiveFilters(f: CommentFilters): number {
  return (
    f.platforms.length +
    f.statuses.length +
    f.intents.length +
    f.sentiments.length +
    (f.confidenceMin > 0 || f.confidenceMax < 100 ? 1 : 0) +
    (f.postId ? 1 : 0) +
    (f.campaign ? 1 : 0) +
    (f.assignee ? 1 : 0) +
    (f.search.trim() ? 1 : 0) +
    (f.dateFrom || f.dateTo ? 1 : 0)
  );
}
