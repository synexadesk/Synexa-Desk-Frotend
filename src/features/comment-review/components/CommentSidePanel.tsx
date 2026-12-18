"use client";

import { useCommentReviewStore } from "@/stores/comment-review-store";
import { useComment } from "../hooks/useComments";
import { CommentCard } from "./CommentCard";
import { PostPreviewCard } from "./PostPreviewCard";
import { AiDecisionCard } from "./AiDecisionCard";
import { CommentThread } from "./CommentThread";
import { CommentActionsBar } from "./CommentActionsBar";
import { CommentReplyBox } from "./CommentReplyBox";

// Opens on the right when you click a comment. Hidden when nothing is selected.
export function CommentSidePanel() {
  const { selectedCommentId, selectComment } = useCommentReviewStore();
  const { data: comment, isLoading } = useComment(selectedCommentId);

  if (!selectedCommentId) return null;

  return (
    <aside className="w-[400px] flex-shrink-0 h-full flex flex-col bg-theme-panel border-l border-theme-border-subtle">
      <div className="flex items-center justify-between px-3 py-2 border-b border-theme-border-subtle">
        <span className="text-[12px] font-bold text-theme-text-primary">Comment</span>
        <button
          type="button"
          onClick={() => selectComment(null)}
          title="Close"
          className="w-6 h-6 rounded-md flex items-center justify-center text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>

      {isLoading || !comment ? (
        <p className="p-4 text-[12px] text-theme-text-muted">Loading…</p>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            <CommentCard comment={comment} />
            <PostPreviewCard post={comment.post} />
            <AiDecisionCard comment={comment} />
            <CommentThread replies={comment.thread} />
          </div>
          <CommentActionsBar comment={comment} />
          {/* key = reset the text box when another comment is opened */}
          <CommentReplyBox key={comment.id} comment={comment} />
        </>
      )}
    </aside>
  );
}
