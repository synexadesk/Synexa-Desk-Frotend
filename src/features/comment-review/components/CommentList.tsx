"use client";

import type { CommentFilters } from "@/types";
import { useCommentReviewStore } from "@/stores/comment-review-store";
import { useCommentMeta, useComments } from "../hooks/useComments";
import { useCommentReviewLive } from "../hooks/useCommentReviewLive";
import { COMMENT_VIEWS, CommentView } from "../constants";
import { CommentRow } from "./CommentRow";

const EMPTY_TEXT: Record<CommentView, string> = {
  all: "No comments match these filters.",
  needs_human: "Nothing needs a human right now 🎉",
  ai_handled: "The AI hasn't handled any comments yet.",
  removed: "No deleted or hidden comments.",
};

// The comment list. The filter icon picks the view, the filter bar narrows it down.
// Click a row to open it in the side panel.
export function CommentList() {
  const { view, filters, selectedCommentId, selectComment } = useCommentReviewStore();
  useCommentReviewLive();

  const currentView = COMMENT_VIEWS.find((v) => v.id === view) ?? COMMENT_VIEWS[0];
  // Status dropdown picked one → use it. Otherwise show every status of the view.
  const query: CommentFilters = {
    ...filters,
    statuses: filters.statuses.length ? filters.statuses : currentView.statuses,
  };

  const { data: comments, isLoading, error } = useComments(query);
  const { data: meta } = useCommentMeta();

  if (isLoading) return <p className="flex-1 p-6 text-[12px] text-theme-text-muted">Loading comments…</p>;
  if (error) return <p className="flex-1 p-6 text-[12px] text-rose-500">Could not load comments: {error.message}</p>;

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <p className="px-4 py-1.5 text-[10.5px] font-mono text-theme-text-muted border-b border-theme-border-subtle">
        <span className="font-semibold text-theme-text-primary">{currentView.label}</span> · {comments?.length ?? 0} comments
      </p>

      <div className="flex-1 overflow-y-auto divide-y divide-theme-border-subtle">
        {comments?.map((comment) => (
          <CommentRow
            key={comment.id}
            comment={comment}
            post={meta?.posts.find((p) => p.id === comment.postId)}
            assignee={meta?.agents.find((a) => a.id === comment.assigneeId)}
            isSelected={comment.id === selectedCommentId}
            onClick={() => selectComment(comment.id)}
          />
        ))}

        {comments?.length === 0 && <p className="p-10 text-center text-[12px] text-theme-text-dim">{EMPTY_TEXT[view]}</p>}
      </div>
    </div>
  );
}
