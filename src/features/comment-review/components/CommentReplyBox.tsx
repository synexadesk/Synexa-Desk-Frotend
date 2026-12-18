"use client";

import { useState } from "react";
import type { SocialComment } from "@/types";
import { useCommentAction } from "../hooks/useComments";

// Reply publicly under the comment. (Private DMs are handled in Tickets.)
export function CommentReplyBox({ comment }: { comment: SocialComment }) {
  const action = useCommentAction(comment.id);
  const [text, setText] = useState("");

  if (comment.status === "hidden" || comment.status === "deleted") return null;

  const send = () => {
    if (!text.trim()) return;
    action.mutate({ type: "reply", text }, { onSuccess: () => setText("") });
  };

  return (
    <div className="p-3 border-t border-theme-border-subtle space-y-1.5">
      <p className="text-[10.5px] font-semibold text-theme-text-primary">Public reply</p>

      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") send();
        }}
        placeholder={
          comment.status === "ai_replied"
            ? "Write your own reply to override the AI…"
            : `Reply to @${comment.author.handle} publicly…`
        }
        className="w-full p-2 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary placeholder:text-theme-text-dim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-none"
      />

      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] text-theme-text-dim">Cmd+Enter to send</span>
        <button
          type="button"
          onClick={send}
          disabled={!text.trim() || action.isPending}
          className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-[11.5px] font-semibold cursor-pointer disabled:opacity-40"
        >
          Post reply
        </button>
      </div>
    </div>
  );
}
