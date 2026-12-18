import type { AuditLogQuery, CommentFilters } from "@/types";

export const commentReviewKeys = {
  all: ["comment-review"] as const,
  lists: () => [...commentReviewKeys.all, "comments"] as const,
  list: (filters: CommentFilters) => [...commentReviewKeys.lists(), filters] as const,
  detail: (id: string) => [...commentReviewKeys.all, "comment", id] as const,
  meta: () => [...commentReviewKeys.all, "meta"] as const,
  rules: () => [...commentReviewKeys.all, "rules"] as const,
  settings: () => [...commentReviewKeys.all, "settings"] as const,
  audit: (query?: AuditLogQuery) =>
    query ? ([...commentReviewKeys.all, "audit", query] as const) : ([...commentReviewKeys.all, "audit"] as const),
};
