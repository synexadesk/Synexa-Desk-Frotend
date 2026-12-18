"use client";

import { useState } from "react";
import Link from "next/link";
import type { FaqSuggestion } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTicketStore } from "@/features/tickets/hooks/useTicketStore";
import { useCaptainActions } from "../hooks/useCaptain";
import { FormField } from "@/components/common/FormField";

// "Review FAQ suggestion": edit the Q&A, look at the conversations it came from, then approve or dismiss
export function ReviewSuggestionDialog({ suggestion, onClose }: { suggestion: FaqSuggestion; onClose: () => void }) {
  const { updateSuggestion, approveSuggestion, dismissSuggestion } = useCaptainActions();
  const tickets = useTicketStore((s) => s.tickets);
  const [question, setQuestion] = useState(suggestion.question);
  const [answer, setAnswer] = useState(suggestion.answer);

  const isValid = question.trim() && answer.trim();
  const sources = suggestion.ticketNumbers.map((number) => ({ number, ticket: tickets.find((t) => t.number === number) }));

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="Review FAQ suggestion"
      description={`Captain grouped ${suggestion.ticketNumbers.length} conversations into this suggestion. Review the evidence and refine the FAQ before approval.`}
      footer={
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              dismissSuggestion(suggestion.id);
              onClose();
            }}
          >
            Dismiss
          </Button>
          <Button
            variant="secondary"
            className="ml-auto"
            disabled={!isValid}
            onClick={() => {
              updateSuggestion(suggestion.id, { question: question.trim(), answer: answer.trim() });
              onClose();
            }}
          >
            Save changes
          </Button>
          <Button
            icon="check"
            disabled={!isValid}
            onClick={() => {
              approveSuggestion(suggestion.id, { question: question.trim(), answer: answer.trim() });
              onClose();
            }}
          >
            Approve FAQ
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-4">
        <div className="space-y-3">
          <FormField label="Question">
            <Input value={question} onChange={(e) => setQuestion(e.target.value)} className="h-8 w-full" aria-label="Question" />
          </FormField>
          <FormField label="Answer">
            <textarea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              aria-label="Answer"
              className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
            />
          </FormField>
          <p className="text-[11px] text-theme-text-muted">Language: {suggestion.language}</p>
        </div>

        <div className="space-y-2">
          <p className="text-[12px] font-semibold text-theme-text-primary">
            Source conversations <span className="font-normal text-theme-text-muted">({sources.length})</span>
          </p>
          <ul className="space-y-1.5">
            {sources.map(({ number, ticket }) => (
              <li key={number}>
                <Link href="/tickets" className="block p-2 rounded-lg border border-theme-border-rim bg-theme-cardalt hover:bg-theme-subtle">
                  <span className="block text-[11.5px] font-semibold text-theme-text-primary">Conversation #{number}</span>
                  <span className="block text-[11px] text-theme-text-muted truncate">{ticket?.subject ?? "Conversation not found"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Dialog>
  );
}
