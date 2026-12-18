"use client";

import { useState } from "react";
import Link from "next/link";
import type { Faq } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useCaptainActions, useCaptainAssistants, useCaptainKnowledge } from "../hooks/useCaptain";
import { PAGE_SIZE } from "../constants";
import { SearchInput } from "@/components/common/SearchInput";
import { BulkSelectBar } from "./BulkSelectBar";
import { Pagination } from "./Pagination";
import { FaqCard } from "./FaqCard";
import { FaqDialog } from "./FaqDialog";

// FAQs tab: search, create, suggestions banner, list with bulk delete + pagination
export function FaqList() {
  const { currentAssistantId } = useCaptainAssistants();
  const { faqs, suggestions, isLoading } = useCaptainKnowledge(currentAssistantId);
  const { deleteFaqs, resyncKnowledge, isResyncing } = useCaptainActions();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [toDelete, setToDelete] = useState<string[]>([]);

  const query = search.trim().toLowerCase();
  const mine = faqs;
  const shown = mine.filter((f) => !query || `${f.question} ${f.answer}`.toLowerCase().includes(query));
  const pageItems = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedHere = selected.filter((id) => shown.some((f) => f.id === id));
  const suggestionCount = suggestions.length;

  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search FAQs..."
        />
        <div className="ml-auto flex items-center gap-2">
          <Button variant="secondary" icon="sync" onClick={() => resyncKnowledge(currentAssistantId)} disabled={isResyncing}>
            {isResyncing ? "Syncing..." : "Resync"}
          </Button>
          <Button icon="add" onClick={() => setIsCreating(true)}>
            Create new FAQ
          </Button>
        </div>
      </div>

      {/* Suggestions banner */}
      {suggestionCount > 0 && (
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-sky-500/10 border border-sky-500/25 text-[12px] text-sky-800 dark:text-sky-200">
          <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
          <span className="flex-1">Captain grouped recurring customer questions into FAQ suggestions.</span>
          <Link href="/captain/faqs/suggestions" className="font-semibold underline">
            Review suggestions ({suggestionCount})
          </Link>
        </div>
      )}

      {/* Bulk bar */}
      {selectedHere.length > 0 && (
        <BulkSelectBar total={shown.length} selected={selectedHere.length} onSelectAll={() => setSelected(shown.map((f) => f.id))} onUnselectAll={() => setSelected([])}>
          <Button size="sm" variant="danger" icon="delete" onClick={() => setToDelete(selectedHere)}>
            Delete
          </Button>
        </BulkSelectBar>
      )}

      {/* List */}
      {isLoading ? (
        <p className="py-12 text-center text-[12px] text-theme-text-muted">Loading FAQs...</p>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-theme-border-rim">
          <span className="material-symbols-outlined text-[32px] text-theme-text-dim">quiz</span>
          <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">No FAQs Found</p>
          <p className="mx-auto max-w-md text-[12px] text-theme-text-muted">
            FAQs help your assistant provide quick and accurate answers to questions from your customers. They can be generated automatically from your content or can be added manually.
          </p>
          <Button icon="add" className="mt-3" onClick={() => setIsCreating(true)}>
            Create new FAQ
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {pageItems.map((faq) => (
            <FaqCard
              key={faq.id}
              faq={faq}
              isSelected={selectedHere.includes(faq.id)}
              showCheckbox={selectedHere.length > 0}
              onToggleSelect={() => toggle(faq.id)}
              onEdit={() => setEditing(faq)}
              onDelete={() => setToDelete([faq.id])}
            />
          ))}
        </ul>
      )}

      <Pagination page={page} total={shown.length} onChange={setPage} />

      {/* Dialogs */}
      <FaqDialog open={isCreating} onClose={() => setIsCreating(false)} />
      {editing && <FaqDialog key={editing.id} faq={editing} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={toDelete.length > 0}
        title={toDelete.length > 1 ? "Delete FAQs?" : "Are you sure to delete the FAQ?"}
        description={toDelete.length > 1 ? "Are you sure you want to delete the selected FAQs? This action cannot be undone." : "This action is permanent."}
        confirmLabel={toDelete.length > 1 ? "Yes, delete all" : "Yes, delete"}
        destructive
        onConfirm={() => {
          deleteFaqs(toDelete);
          setSelected([]);
          setToDelete([]);
        }}
        onCancel={() => setToDelete([])}
      />
    </div>
  );
}
