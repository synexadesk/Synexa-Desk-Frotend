"use client";

import { useState } from "react";
import type { DocumentStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useCaptainActions, useCaptainAssistants, useCaptainKnowledge } from "../hooks/useCaptain";
import { DOCUMENT_STATUS_LABEL, PAGE_SIZE } from "../constants";
import { SearchInput } from "@/components/common/SearchInput";
import { BulkSelectBar } from "./BulkSelectBar";
import { Pagination } from "./Pagination";
import { DocumentCard } from "./DocumentCard";
import { AddDocumentDialog } from "./AddDocumentDialog";
import { DocumentDetailsPanel } from "./DocumentDetailsPanel";

type SortBy = "updated" | "created" | "used";

// Documents tab: search, filters, list, bulk refresh / delete, resync, details panel
export function DocumentList() {
  const { currentAssistantId } = useCaptainAssistants();
  const { documents, isLoading } = useCaptainKnowledge(currentAssistantId);
  const { refreshDocuments, deleteDocuments, resyncKnowledge, isResyncing } = useCaptainActions();
  const [search, setSearch] = useState("");
  const [source, setSource] = useState<"" | "url" | "pdf">("");
  const [status, setStatus] = useState<"" | DocumentStatus>("");
  const [sortBy, setSortBy] = useState<SortBy>("updated");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string[]>([]);

  const query = search.trim().toLowerCase();
  const mine = documents;
  const shown = mine
    .filter((d) => !query || `${d.name} ${d.url}`.toLowerCase().includes(query))
    .filter((d) => !source || d.sourceType === source)
    .filter((d) => !status || d.status === status)
    .sort((a, b) =>
      sortBy === "used" ? b.usedInConversations - a.usedInConversations : sortBy === "created" ? b.createdAt.localeCompare(a.createdAt) : b.updatedAt.localeCompare(a.updatedAt)
    );
  const pageItems = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedHere = selected.filter((id) => shown.some((d) => d.id === id));
  const canRefreshSelected = shown.some((d) => selectedHere.includes(d.id) && (d.sourceType === "url" || d.status === "failed" || d.status === "needs_update"));
  const openDoc = mine.find((d) => d.id === openId);

  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const resetPage = () => setPage(1);

  return (
    <div className="space-y-3">
      {/* Toolbar: search + filters, or the bulk bar when something is ticked */}
      {selectedHere.length > 0 ? (
        <BulkSelectBar total={shown.length} selected={selectedHere.length} onSelectAll={() => setSelected(shown.map((d) => d.id))} onUnselectAll={() => setSelected([])}>
          {canRefreshSelected && (
            <Button size="sm" variant="secondary" icon="refresh" onClick={() => refreshDocuments(selectedHere)}>
              Refresh
            </Button>
          )}
          <Button size="sm" variant="danger" icon="delete" onClick={() => setToDelete(selectedHere)}>
            Delete
          </Button>
        </BulkSelectBar>
      ) : (
        <div className="flex items-center gap-2 flex-wrap">
          <SearchInput value={search} onChange={(v) => { setSearch(v); resetPage(); }} />
          <Select value={source} onChange={(e) => { setSource(e.target.value as typeof source); if (e.target.value === "pdf") setStatus(""); resetPage(); }} className="h-8" aria-label="Source">
            <option value="">All sources</option>
            <option value="url">Web pages</option>
            <option value="pdf">PDFs</option>
          </Select>
          {source !== "pdf" && (
            <Select value={status} onChange={(e) => { setStatus(e.target.value as typeof status); if (e.target.value) setSource("url"); resetPage(); }} className="h-8" aria-label="Status">
              <option value="">Any status</option>
              {(Object.keys(DOCUMENT_STATUS_LABEL) as DocumentStatus[]).map((s) => (
                <option key={s} value={s}>
                  {DOCUMENT_STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          )}
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)} className="h-8" aria-label="Sort">
            <option value="updated">Recently updated</option>
            <option value="created">Recently created</option>
            <option value="used">Most used in conversations</option>
          </Select>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="secondary" icon="sync" onClick={() => resyncKnowledge(currentAssistantId)} disabled={isResyncing}>
              {isResyncing ? "Syncing..." : "Resync"}
            </Button>
            <Button icon="add" onClick={() => setIsAdding(true)}>
              Create a new document
            </Button>
          </div>
        </div>
      )}

      {/* List / empty states */}
      {isLoading ? (
        <p className="py-12 text-center text-[12px] text-theme-text-muted">Loading documents...</p>
      ) : mine.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-theme-border-rim">
          <span className="material-symbols-outlined text-[32px] text-theme-text-dim">description</span>
          <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">No documents available</p>
          <p className="mx-auto max-w-md text-[12px] text-theme-text-muted">
            Documents are used by your assistant to generate FAQs. You can import documents to provide context for your assistant.
          </p>
          <Button icon="add" className="mt-3" onClick={() => setIsAdding(true)}>
            Create a new document
          </Button>
        </div>
      ) : shown.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[14px] font-semibold text-theme-text-primary">No matching documents</p>
          <p className="text-[12px] text-theme-text-muted">Try changing the source, status, or search term.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {pageItems.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              isSelected={selectedHere.includes(doc.id)}
              showCheckbox={selectedHere.length > 0}
              onToggleSelect={() => toggle(doc.id)}
              onOpen={() => setOpenId(doc.id)}
              onDelete={() => setToDelete([doc.id])}
            />
          ))}
        </ul>
      )}

      <Pagination page={page} total={shown.length} onChange={setPage} />

      {/* Dialogs & panel */}
      <AddDocumentDialog open={isAdding} onClose={() => setIsAdding(false)} />
      {openDoc && <DocumentDetailsPanel doc={openDoc} onClose={() => setOpenId(null)} />}
      <ConfirmDialog
        open={toDelete.length > 0}
        title={toDelete.length > 1 ? "Delete documents?" : "Are you sure to delete the document?"}
        description={
          toDelete.length > 1
            ? "Are you sure you want to delete the selected documents? This action cannot be undone."
            : "This action is permanent. Deleting this document will permanently erase all generated knowledge."
        }
        confirmLabel={toDelete.length > 1 ? "Yes, delete all" : "Yes, delete"}
        destructive
        onConfirm={() => {
          deleteDocuments(toDelete);
          setSelected([]);
          setToDelete([]);
        }}
        onCancel={() => setToDelete([])}
      />
    </div>
  );
}
