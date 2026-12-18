"use client";

import { useState } from "react";
import type { TicketMessage } from "@/types";
import { useAuth } from "@/providers/AuthProvider";
import { useAgents } from "@/features/settings/hooks/useAgents";
import { useTicketActions } from "../hooks/useTickets";
import { TimeAgo } from "./TimeAgo";

const buttonClass = "h-7 px-3 rounded-md text-[11px] font-semibold cursor-pointer";

// Captain reply waiting for review (Captain → Settings → Review replies before sending).
// Only the reviewer or an administrator gets Send / Edit / Discard; others just see who it waits for.
export function AiDraftBox({ message }: { message: TicketMessage }) {
  const { reviewDraft } = useTicketActions();
  const { agents } = useAgents();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(message.text);

  const draft = message.draft;
  if (!draft) return null;
  const reviewerName = draft.reviewerId === "anyone" ? "anyone on the team" : agents.find((a) => a.id === draft.reviewerId)?.name ?? "the reviewer";
  const canReview = !!user && (draft.reviewerId === "anyone" || draft.reviewerId === user.memberId || user.accessRole === "admin");
  const decide = (decision: "send" | "discard") => {
    reviewDraft(message.ticketId, message.id, decision, isEditing ? text : undefined);
    setIsEditing(false); // the sent (edited) reply now shows as its own message below
  };

  return (
    <div className={`max-w-2xl ml-auto space-y-1 ${draft.status === "replaced" || draft.status === "discarded" ? "opacity-60" : ""}`} aria-label="AI draft">
      <div className="flex items-center justify-end gap-2 text-[11px]">
        <span className="font-semibold text-theme-text-primary">{message.author}</span>
        <span className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
          <span className="material-symbols-outlined text-[12px]">lock</span>
          AI draft
        </span>
        <TimeAgo date={message.createdAt} className="font-mono text-[10px] text-theme-text-dim" />
      </div>

      {isEditing ? (
        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Edit AI draft"
          className="w-full p-3 rounded-xl bg-theme-card border border-amber-500/40 text-[12px] text-theme-text-primary focus:outline-none resize-y"
        />
      ) : (
        <div className={`p-3 rounded-xl rounded-tr-none text-[12px] leading-relaxed whitespace-pre-wrap bg-amber-500/10 border border-amber-500/30 text-theme-text-primary ${draft.status === "replaced" ? "line-through" : ""}`}>
          {message.text}
        </div>
      )}

      {/* Status under the draft */}
      <div className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/30 text-[11.5px]">
        {draft.status === "waiting" && (
          <div className="space-y-2">
            <p className="text-amber-700 dark:text-amber-300">⏳ AI draft: not sent yet. Waiting for {reviewerName} to review it.</p>
            {canReview && (
              <div className="flex gap-1.5">
                <button type="button" onClick={() => decide("send")} disabled={!text.trim()} className={`${buttonClass} bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 disabled:opacity-40`}>
                  Send
                </button>
                {isEditing ? (
                  <button type="button" onClick={() => { setIsEditing(false); setText(message.text); }} className={`${buttonClass} border border-theme-border-rim text-theme-text-primary hover:bg-theme-subtle`}>
                    Cancel edit
                  </button>
                ) : (
                  <button type="button" onClick={() => setIsEditing(true)} className={`${buttonClass} border border-theme-border-rim text-theme-text-primary hover:bg-theme-subtle`}>
                    Edit
                  </button>
                )}
                <button type="button" onClick={() => decide("discard")} className={`${buttonClass} text-rose-600 dark:text-rose-400 hover:bg-rose-500/10`}>
                  Discard
                </button>
              </div>
            )}
          </div>
        )}
        {draft.status === "sent" && <p className="text-emerald-700 dark:text-emerald-300">✓ Sent to the customer{draft.decidedAt && <> · <TimeAgo date={draft.decidedAt} /></>}</p>}
        {draft.status === "discarded" && <p className="text-theme-text-muted">Discarded. Nothing was sent.</p>}
        {draft.status === "replaced" && <p className="text-theme-text-muted">Replaced by a newer draft. It can&apos;t be sent.</p>}
      </div>
    </div>
  );
}
