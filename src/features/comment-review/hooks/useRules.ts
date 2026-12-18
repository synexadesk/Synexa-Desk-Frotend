"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AiSettings, AuditLogQuery, CommentPlatform, RoutingRule } from "@/types";
import { commentReviewApi } from "../api";
import { commentReviewKeys } from "./query-keys";

export function useRules() {
  return useQuery({ queryKey: commentReviewKeys.rules(), queryFn: commentReviewApi.getRules });
}

function useAfterRulesChange() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: commentReviewKeys.rules() });
    qc.invalidateQueries({ queryKey: commentReviewKeys.audit() });
  };
}

export function useCreateRule() {
  const after = useAfterRulesChange();
  return useMutation({
    mutationFn: (rule: Omit<RoutingRule, "id">) => commentReviewApi.createRule(rule),
    onSettled: after,
  });
}

/** Optimistic so the On/Off toggle feels instant; rolls back on error. */
export function useUpdateRule() {
  const qc = useQueryClient();
  const after = useAfterRulesChange();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Omit<RoutingRule, "id">> }) =>
      commentReviewApi.updateRule(id, patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: commentReviewKeys.rules() });
      const previous = qc.getQueryData<RoutingRule[]>(commentReviewKeys.rules());
      qc.setQueryData<RoutingRule[]>(commentReviewKeys.rules(), (rules) =>
        rules?.map((r) => (r.id === id ? { ...r, ...patch } : r))
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(commentReviewKeys.rules(), ctx.previous);
    },
    onSettled: after,
  });
}

export function useDeleteRule() {
  const after = useAfterRulesChange();
  return useMutation({
    mutationFn: (id: string) => commentReviewApi.deleteRule(id),
    onSettled: after,
  });
}

export function useTestRule() {
  return useMutation({
    mutationFn: (input: { text: string; platform: CommentPlatform }) => commentReviewApi.testRule(input),
  });
}

export function useAiSettings() {
  return useQuery({ queryKey: commentReviewKeys.settings(), queryFn: commentReviewApi.getSettings });
}

export function useUpdateAiSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<AiSettings>) => commentReviewApi.updateSettings(patch),
    onSuccess: (settings) => qc.setQueryData(commentReviewKeys.settings(), settings),
    onSettled: () => qc.invalidateQueries({ queryKey: commentReviewKeys.audit() }),
  });
}

export function useAuditLog(query: AuditLogQuery) {
  return useQuery({
    queryKey: commentReviewKeys.audit(query),
    queryFn: () => commentReviewApi.getAuditLog(query),
  });
}
