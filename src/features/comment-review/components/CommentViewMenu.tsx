"use client";

import { useState } from "react";
import { useCommentReviewStore } from "@/stores/comment-review-store";
import { useAllComments } from "../hooks/useComments";
import { COMMENT_VIEWS } from "../constants";

// Filter icon next to search: pick All comments / Needs Human / AI Handled / Deleted / Hidden
export function CommentViewMenu() {
  const { view, setView } = useCommentReviewStore();
  const { data: comments = [] } = useAllComments();
  const [isOpen, setIsOpen] = useState(false);

  const isFiltered = view !== "all";

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="Filter comments"
        className={`relative w-8 h-8 rounded-lg flex items-center justify-center border cursor-pointer ${
          isOpen || isFiltered
            ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
            : "bg-theme-card text-theme-text-muted hover:text-theme-text-primary border-theme-border-rim"
        }`}
      >
        <span className="material-symbols-outlined text-[16px]">tune</span>
      </button>

      {isOpen && (
        <>
          {/* Click anywhere outside to close */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute left-0 top-[calc(100%+4px)] z-50 w-56 p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl">
            <p className="px-2 pt-1.5 pb-1 text-[9.5px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Show</p>

            {COMMENT_VIEWS.map((option) => {
              const count = comments.filter((c) => option.statuses.includes(c.status)).length;
              const isActive = view === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setView(option.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12px] cursor-pointer ${
                    isActive
                      ? "bg-theme-selected text-theme-text-primary font-semibold"
                      : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{option.icon}</span>
                  <span className="flex-1 text-left">{option.label}</span>
                  <span className="font-mono text-[10.5px]">{count}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
