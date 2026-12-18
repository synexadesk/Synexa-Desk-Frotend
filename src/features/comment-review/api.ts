import { apiRequest } from "@/lib/api-client";
import type {
  AiSettings,
  AuditLogEntry,
  AuditLogQuery,
  BulkActionType,
  CommentActionPayload,
  CommentFilters,
  CommentPlatform,
  CommentReviewMeta,
  RoutingRule,
  RuleTestResult,
  SocialComment,
  SocialCommentDetail,
} from "@/types";
import { filtersToSearchParams } from "./lib/filters";

// Comments ↔ backend (the Nest API: /comment-review/…): the comments, their actions, notes, posts / agents and the history.
// The AI parts (routing rules, AI settings, "test a rule") still use the Next mock (src/app/api/comment-review)
// until the AI side is built.
const NEST = "/comment-review";
const BASE = "/api/comment-review"; // the Next mock (AI parts only)
const local = { baseUrl: "" };

function withQuery(path: string, params: URLSearchParams) {
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export const commentReviewApi = {
  getComments: (filters: CommentFilters, signal?: AbortSignal) =>
    apiRequest<SocialComment[]>(withQuery(`${NEST}/comments`, filtersToSearchParams(filters)), { signal }),

  getComment: (id: string, signal?: AbortSignal) =>
    apiRequest<SocialCommentDetail>(`${NEST}/comments/${encodeURIComponent(id)}`, { signal }),

  applyAction: (id: string, payload: CommentActionPayload) =>
    apiRequest<SocialCommentDetail>(`${NEST}/comments/${encodeURIComponent(id)}/actions`, {
      method: "POST",
      body: payload,
    }),

  bulkAction: (ids: string[], type: BulkActionType, assigneeId?: string | null) =>
    apiRequest<{ updated: number }>(`${NEST}/comments/bulk`, {
      method: "POST",
      body: { ids, type, assigneeId },
    }),

  addNote: (id: string, body: string) =>
    apiRequest<SocialCommentDetail>(`${NEST}/comments/${encodeURIComponent(id)}/notes`, {
      method: "POST",
      body: { body },
    }),

  getMeta: () => apiRequest<CommentReviewMeta>(`${NEST}/meta`),

  getRules: () => apiRequest<RoutingRule[]>(`${BASE}/rules`, local),

  createRule: (rule: Omit<RoutingRule, "id">) =>
    apiRequest<RoutingRule>(`${BASE}/rules`, { ...local, method: "POST", body: rule }),

  updateRule: (id: string, patch: Partial<Omit<RoutingRule, "id">>) =>
    apiRequest<RoutingRule>(`${BASE}/rules/${encodeURIComponent(id)}`, { ...local, method: "PATCH", body: patch }),

  deleteRule: (id: string) =>
    apiRequest<{ ok: true }>(`${BASE}/rules/${encodeURIComponent(id)}`, { ...local, method: "DELETE" }),

  testRule: (input: { text: string; platform: CommentPlatform }) =>
    apiRequest<RuleTestResult>(`${BASE}/rules/test`, { ...local, method: "POST", body: input }),

  getSettings: () => apiRequest<AiSettings>(`${BASE}/settings`, local),

  updateSettings: (patch: Partial<AiSettings>) =>
    apiRequest<AiSettings>(`${BASE}/settings`, { ...local, method: "PUT", body: patch }),

  getAuditLog: (query: AuditLogQuery) => {
    const params = new URLSearchParams();
    if (query.actorId) params.set("actorId", query.actorId);
    if (query.dateFrom) params.set("dateFrom", query.dateFrom);
    if (query.dateTo) params.set("dateTo", query.dateTo);
    return apiRequest<AuditLogEntry[]>(withQuery(`${NEST}/audit`, params));
  },
};
