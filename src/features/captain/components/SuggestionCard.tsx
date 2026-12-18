"use client";

import type { FaqSuggestion } from "@/types";
import { Button } from "@/components/ui/button";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";

// One FAQ suggestion: how many conversations asked it, language, Q&A, review / dismiss / approve
export function SuggestionCard({ suggestion, onReview }: { suggestion: FaqSuggestion; onReview: () => void }) {
  const { assistants } = useCaptainAssistants();
  const { approveSuggestion, dismissSuggestion } = useCaptainActions();
  const assistantName = assistants.find((a) => a.id === suggestion.assistantId)?.name;

  return (
    <li className="p-3 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
      <div className="flex items-center gap-1.5 text-[10.5px] font-semibold">
        <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300">{suggestion.ticketNumbers.length} conversations</span>
        <span className="px-2 py-0.5 rounded-full bg-theme-subtle text-theme-text-secondary">{suggestion.language}</span>
      </div>
      <p className="text-[13px] font-semibold text-theme-text-primary">{suggestion.question}</p>
      <p className="text-[12px] text-theme-text-secondary line-clamp-2">{suggestion.answer}</p>
      <button type="button" onClick={onReview} className="text-[11.5px] font-semibold text-theme-text-primary underline cursor-pointer">
        Review sources
      </button>

      <div className="flex items-center gap-3 pt-1 text-[11px] text-theme-text-muted">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[13px]">smart_toy</span>
          {assistantName}
        </span>
        <TimeAgo date={suggestion.createdAt} />
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => dismissSuggestion(suggestion.id)}>
            Dismiss
          </Button>
          <Button size="sm" icon="check" onClick={() => approveSuggestion(suggestion.id, suggestion)}>
            Approve
          </Button>
        </div>
      </div>
    </li>
  );
}
