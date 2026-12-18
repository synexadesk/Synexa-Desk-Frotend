"use client";

import type { CommentActionPayload, SocialComment } from "@/types";
import { Select } from "@/components/ui/select";
import { useCommentAction, useCommentMeta } from "../hooks/useComments";
import { MODERATION_INTENTS } from "../constants";

const buttonClass =
  "h-8 px-2.5 flex items-center gap-1 rounded-lg border text-[11.5px] font-medium cursor-pointer disabled:opacity-40";

// Assign / Approve / Resolve / Hide / Delete / Restore buttons for the open comment
export function CommentActionsBar({ comment }: { comment: SocialComment }) {
  const { data: meta } = useCommentMeta();
  const action = useCommentAction(comment.id);
  const run = (payload: CommentActionPayload) => action.mutate(payload);

  const isRemoved = comment.status === "hidden" || comment.status === "deleted";
  const isAiHandled = comment.status === "ai_replied";
  const isScamOrVulgar = MODERATION_INTENTS.includes(comment.ai.intent);

  // Deleted / hidden comments can only be restored
  if (isRemoved) {
    return (
      <div className="p-3 border-t border-theme-border-subtle">
        <button
          type="button"
          onClick={() => run({ type: "restore" })}
          disabled={action.isPending}
          className={`${buttonClass} w-full justify-center bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-transparent`}
        >
          <span className="material-symbols-outlined text-[15px]">restore</span>
          Restore comment
        </button>
      </div>
    );
  }

  return (
    <div className="p-3 border-t border-theme-border-subtle space-y-2">
      {isScamOrVulgar && (
        <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
          ⚠ Looks like {comment.ai.intent}. You probably want to delete or hide it.
        </p>
      )}

      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Assign */}
        <Select
          value={comment.assigneeId ?? ""}
          onChange={(e) => run({ type: "assign", assigneeId: e.target.value || null })}
          aria-label="Assign to"
          className="h-8 text-[11.5px]"
        >
          <option value="">Unassigned</option>
          {meta?.agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name}
            </option>
          ))}
        </Select>

        {/* AI handled → approve. Needs human → mark resolved. */}
        {isAiHandled ? (
          <button type="button" onClick={() => run({ type: "resolve" })} disabled={action.isPending} className={`${buttonClass} bg-emerald-600 text-white border-transparent hover:bg-emerald-500`}>
            <span className="material-symbols-outlined text-[15px]">check</span>
            Approve AI reply
          </button>
        ) : (
          comment.status !== "resolved" && (
            <button type="button" onClick={() => run({ type: "resolve" })} disabled={action.isPending} className={`${buttonClass} bg-theme-card border-theme-border-rim text-theme-text-primary hover:bg-theme-subtle`}>
              <span className="material-symbols-outlined text-[15px]">task_alt</span>
              Mark resolved
            </button>
          )
        )}

        <button type="button" onClick={() => run({ type: "hide" })} disabled={action.isPending} className={`${buttonClass} bg-theme-card border-theme-border-rim text-theme-text-primary hover:bg-theme-subtle`}>
          <span className="material-symbols-outlined text-[15px]">visibility_off</span>
          Hide
        </button>
        <button
          type="button"
          onClick={() => run({ type: "delete" })}
          disabled={action.isPending}
          className={`${buttonClass} ${
            isScamOrVulgar ? "bg-rose-600 text-white border-transparent hover:bg-rose-500" : "bg-theme-card border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">delete</span>
          Delete
        </button>
      </div>

      {isAiHandled && <p className="text-[10.5px] text-theme-text-dim">AI got it wrong? Write your own reply below to override it.</p>}
      {action.error && <p className="text-[11px] text-rose-500">{action.error.message}</p>}
    </div>
  );
}
