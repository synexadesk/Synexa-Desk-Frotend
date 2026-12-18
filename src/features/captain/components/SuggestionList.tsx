"use client";

import { useState } from "react";
import Link from "next/link";
import type { FaqSuggestion } from "@/types";
import { useCaptainAssistants, useCaptainKnowledge } from "../hooks/useCaptain";
import { SearchInput } from "@/components/common/SearchInput";
import { SuggestionCard } from "./SuggestionCard";
import { ReviewSuggestionDialog } from "./ReviewSuggestionDialog";

// FAQ suggestions page: questions customers keep asking, most-asked first
export function SuggestionList() {
  const { currentAssistantId } = useCaptainAssistants();
  const { suggestions, isLoading } = useCaptainKnowledge(currentAssistantId);
  const [search, setSearch] = useState("");
  const [reviewing, setReviewing] = useState<FaqSuggestion | null>(null);

  const query = search.trim().toLowerCase();
  const shown = suggestions
    .filter((s) => !query || `${s.question} ${s.answer}`.toLowerCase().includes(query))
    .sort((a, b) => b.ticketNumbers.length - a.ticketNumbers.length); // ranked by customer demand

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Link href="/captain/faqs" className="h-8 px-2 flex items-center gap-1 rounded-lg text-[12px] text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle">
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          FAQs
        </Link>
        <h2 className="text-[14px] font-semibold text-theme-text-primary">FAQ suggestions</h2>
        <div className="ml-auto">
          <SearchInput value={search} onChange={setSearch} placeholder="Search suggestions..." />
        </div>
      </div>

      {shown.length > 0 && (
        <p className="text-[12px] text-theme-text-muted">
          <b className="text-theme-text-primary">{shown.length} suggestions to review</b> · Ranked by customer demand
        </p>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-[12px] text-theme-text-muted">Loading suggestions...</p>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-theme-border-rim">
          <span className="material-symbols-outlined text-[32px] text-emerald-500">task_alt</span>
          <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">The review queue is clear</p>
          <p className="text-[12px] text-theme-text-muted">New FAQ suggestions will appear here when they are ready to review.</p>
          {query && (
            <button type="button" onClick={() => setSearch("")} className="mt-2 text-[12px] underline text-theme-text-primary cursor-pointer">
              Clear search
            </button>
          )}
        </div>
      ) : (
        <ul className="space-y-2">
          {shown.map((suggestion) => (
            <SuggestionCard key={suggestion.id} suggestion={suggestion} onReview={() => setReviewing(suggestion)} />
          ))}
        </ul>
      )}

      {reviewing && <ReviewSuggestionDialog key={reviewing.id} suggestion={reviewing} onClose={() => setReviewing(null)} />}
    </div>
  );
}
