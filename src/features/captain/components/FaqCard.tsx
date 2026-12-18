"use client";

import Link from "next/link";
import type { Faq } from "@/types";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useCaptainAssistants, useCaptainKnowledge } from "../hooks/useCaptain";
import { MoreMenu } from "@/components/common/MoreMenu";

interface FaqCardProps {
  faq: Faq;
  isSelected: boolean;
  showCheckbox: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

// One FAQ: question, answer, where it came from, when it was updated
export function FaqCard({ faq, isSelected, showCheckbox, onToggleSelect, onEdit, onDelete }: FaqCardProps) {
  const { assistants } = useCaptainAssistants();
  const { documents } = useCaptainKnowledge(faq.assistantId);
  const assistantName = assistants.find((a) => a.id === faq.assistantId)?.name;

  // Where the FAQ came from
  let source: React.ReactNode = null;
  if (faq.source.type === "document") {
    const documentId = faq.source.documentId;
    const doc = documents.find((d) => d.id === documentId);
    source = (
      <span className="flex items-center gap-1">
        <span className="material-symbols-outlined text-[13px]">description</span>
        {doc ? doc.name || doc.url : "Deleted document"}
      </span>
    );
  } else if (faq.source.type === "manual") {
    source = (
      <span className="flex items-center gap-1">
        <span className="material-symbols-outlined text-[13px]">person</span>
        {faq.source.userName}
      </span>
    );
  } else {
    source = (
      <Link href="/tickets" className="flex items-center gap-1 hover:underline">
        <span className="material-symbols-outlined text-[13px]">forum</span>
        Conversation #{faq.source.ticketNumber}
      </Link>
    );
  }

  return (
    <li className={`group p-3 rounded-xl bg-theme-card border ${isSelected ? "border-zinc-500" : "border-theme-border-rim"}`}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label="Select FAQ"
          className={`mt-1 ${showCheckbox || isSelected ? "" : "opacity-0 group-hover:opacity-100"}`}
        />
        <div className="flex-1 min-w-0 space-y-1">
          <p className="text-[13px] font-semibold text-theme-text-primary truncate">{faq.question}</p>
          <p className="text-[12px] text-theme-text-secondary line-clamp-5 whitespace-pre-wrap">{faq.answer}</p>
        </div>
        <MoreMenu
          items={[
            { label: "Edit", icon: "edit", onClick: onEdit },
            { label: "Delete", icon: "delete", danger: true, onClick: onDelete },
          ]}
        />
      </div>

      <div className="mt-2 pl-7 flex items-center gap-3 flex-wrap text-[11px] text-theme-text-muted">
        {assistantName && (
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px]">smart_toy</span>
            {assistantName}
          </span>
        )}
        {source}
        {faq.source.type === "manual" && faq.usedInConversations > 0 && (
          <span className="flex items-center gap-1" title={`Used in ${faq.usedInConversations} conversations`}>
            <span className="material-symbols-outlined text-[13px]">chat</span>
            {faq.usedInConversations}
          </span>
        )}
        <TimeAgo date={faq.updatedAt} className="ml-auto" />
      </div>
    </li>
  );
}
