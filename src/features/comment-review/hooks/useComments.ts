"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BulkActionType, CommentActionPayload, CommentFilters } from "@/types";
import { commentReviewApi } from "../api";
import { commentReviewKeys } from "./query-keys";
import { DEFAULT_FILTERS } from "../constants";

export function useComments(filters: CommentFilters) {
  return useQuery({
    queryKey: commentReviewKeys.list(filters),
    queryFn: ({ signal }) => commentReviewApi.getComments(filters, signal),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}

/** Every comment, no filters (used by Analytics) */
export function useAllComments() {
  return useComments(DEFAULT_FILTERS);
}

export function useComment(id: string | null) {
  return useQuery({
    queryKey: commentReviewKeys.detail(id ?? ""),
    queryFn: ({ signal }) => commentReviewApi.getComment(id!, signal),
    enabled: !!id,
  });
}

export function useCommentMeta() {
  return useQuery({
    queryKey: commentReviewKeys.meta(),
    queryFn: commentReviewApi.getMeta,
    staleTime: 5 * 60_000,
  });
}

/** Any comment mutation changes lists (status/assignee) and appends to the audit log. */
function useInvalidateAfterCommentChange() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: commentReviewKeys.lists() });
    qc.invalidateQueries({ queryKey: commentReviewKeys.audit() });
  };
}

export function useCommentAction(id: string) {
  const qc = useQueryClient();
  const invalidate = useInvalidateAfterCommentChange();
  return useMutation({
    mutationFn: (payload: CommentActionPayload) => commentReviewApi.applyAction(id, payload),
    onSuccess: (detail) => {
      qc.setQueryData(commentReviewKeys.detail(id), detail);
      invalidate();
    },
  });
}

export function useAddNote(id: string) {
  const qc = useQueryClient();
  const invalidate = useInvalidateAfterCommentChange();
  return useMutation({
    mutationFn: (body: string) => commentReviewApi.addNote(id, body),
    onSuccess: (detail) => {
      qc.setQueryData(commentReviewKeys.detail(id), detail);
      invalidate();
    },
  });
}

export function useBulkAction() {
  const qc = useQueryClient();
  const invalidate = useInvalidateAfterCommentChange();
  return useMutation({
    mutationFn: ({ ids, type, assigneeId }: { ids: string[]; type: BulkActionType; assigneeId?: string | null }) =>
      commentReviewApi.bulkAction(ids, type, assigneeId),
    onSuccess: (_, { ids }) => {
      ids.forEach((id) => qc.invalidateQueries({ queryKey: commentReviewKeys.detail(id) }));
      invalidate();
    },
  });
}
