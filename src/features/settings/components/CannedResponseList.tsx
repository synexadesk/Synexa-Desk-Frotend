"use client";

import { useState } from "react";
import type { CannedResponse } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { SearchInput } from "@/components/common/SearchInput";
import { useCannedResponseActions, useCannedResponses } from "../hooks/useCannedResponses";
import { CannedResponseDialog } from "./CannedResponseDialog";
import { EmptyList } from "./EmptyList";

// Canned responses: saved replies agents insert with /shortcode
export function CannedResponseList() {
  const { cannedResponses } = useCannedResponses(); // from the backend
  const { removeCannedResponse } = useCannedResponseActions();
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<CannedResponse | null>(null);
  const [toDelete, setToDelete] = useState<CannedResponse | null>(null);

  const q = search.trim().toLowerCase();
  const shown = cannedResponses.filter((r) => !q || `${r.shortCode} ${r.content}`.toLowerCase().includes(q));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search canned responses..." />
        <Button icon="add" className="ml-auto" onClick={() => setIsAdding(true)}>
          Add canned response
        </Button>
      </div>

      {cannedResponses.length === 0 ? (
        <EmptyList icon="quickreply" title="No canned responses yet" text="Save replies you send often. Agents insert them with / in the reply box." />
      ) : (
        <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
          {shown.map((r) => (
            <li key={r.id} className="flex items-start gap-3 p-3">
              <span className="px-2 py-0.5 rounded bg-theme-subtle font-mono text-[12px] font-semibold text-theme-text-primary">/{r.shortCode}</span>
              <p className="flex-1 text-[12.5px] text-theme-text-secondary">{r.content}</p>
              <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(r)} />
              <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(r)} />
            </li>
          ))}
          {shown.length === 0 && <li className="p-6 text-center text-[12px] text-theme-text-dim">No canned responses found.</li>}
        </ul>
      )}

      <CannedResponseDialog open={isAdding} onClose={() => setIsAdding(false)} />
      {editing && <CannedResponseDialog key={editing.id} response={editing} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete /${toDelete?.shortCode}?`}
        description="Agents will no longer be able to insert it."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeCannedResponse(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
