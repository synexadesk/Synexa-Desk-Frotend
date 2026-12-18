"use client";

import type { CaptainDocument } from "@/types";
import { useCaptainActions, useCaptainAssistants, useCaptainKnowledge } from "../hooks/useCaptain";
import { MoreMenu } from "@/components/common/MoreMenu";
import { DocumentSyncStatus } from "./DocumentSyncStatus";

interface DocumentCardProps {
  doc: CaptainDocument;
  isSelected: boolean;
  showCheckbox: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
  onDelete: () => void;
}

// One document: name, source, how many FAQs it produced, sync status
export function DocumentCard({ doc, isSelected, showCheckbox, onToggleSelect, onOpen, onDelete }: DocumentCardProps) {
  const { assistants } = useCaptainAssistants();
  const { faqs } = useCaptainKnowledge(doc.assistantId);
  const { refreshDocuments } = useCaptainActions();
  const faqCount = faqs.filter((f) => f.source.type === "document" && f.source.documentId === doc.id).length;
  const assistantName = assistants.find((a) => a.id === doc.assistantId)?.name;
  const canRefresh = doc.sourceType === "url" || doc.status === "failed" || doc.status === "needs_update";

  return (
    <li className={`group p-3 rounded-xl bg-theme-card border ${isSelected ? "border-zinc-500" : "border-theme-border-rim"}`}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label={`Select ${doc.name || doc.url}`}
          className={`mt-1 ${showCheckbox || isSelected ? "" : "opacity-0 group-hover:opacity-100"}`}
        />
        <span className="material-symbols-outlined text-[20px] text-theme-text-muted mt-0.5">{doc.sourceType === "pdf" ? "picture_as_pdf" : doc.sourceType === "text" ? "notes" : "language"}</span>
        <div className="flex-1 min-w-0">
          <button type="button" onClick={onOpen} className="block max-w-full text-left text-[13px] font-semibold text-theme-text-primary truncate hover:underline cursor-pointer">
            {doc.name || doc.url}
          </button>
          {doc.sourceType === "url" ? (
            <a href={doc.url} target="_blank" rel="noreferrer" className="block text-[11.5px] text-theme-text-muted truncate hover:underline">
              {doc.url.replace(/^https?:\/\//, "")}
            </a>
          ) : doc.sourceType === "pdf" ? (
            <span className="block text-[11.5px] text-theme-text-muted">
              PDF · {doc.url} {doc.fileSizeMb !== undefined && `· ${doc.fileSizeMb} MB`}
            </span>
          ) : (
            <span className="block text-[11.5px] text-theme-text-muted">Text · {doc.content.length} characters · {doc.url}</span>
          )}
        </div>
        <MoreMenu
          items={[
            ...(canRefresh ? [{ label: doc.status === "failed" ? "Retry refresh" : "Refresh now", icon: "refresh", onClick: () => refreshDocuments([doc.id]) }] : []),
            { label: "Delete Document", icon: "delete", danger: true, onClick: onDelete },
          ]}
        />
      </div>

      <div className="mt-2 pl-[3.25rem] flex items-center gap-3 flex-wrap text-[11px] text-theme-text-muted">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[13px]">smart_toy</span>
          {assistantName}
        </span>
        <span>
          {faqCount} {faqCount === 1 ? "FAQ" : "FAQs"}
        </span>
        <span className="ml-auto">
          <DocumentSyncStatus doc={doc} onRetry={() => refreshDocuments([doc.id])} />
        </span>
      </div>
    </li>
  );
}
