"use client";

import { useState } from "react";
import type { Label } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { SearchInput } from "@/components/common/SearchInput";
import { useLabelActions, useLabels } from "../hooks/useLabels";
import { LabelDialog } from "./LabelDialog";
import { EmptyList } from "./EmptyList";

// Labels: tags you put on tickets (shipping, returns, vip...)
export function LabelList() {
  const { labels } = useLabels(); // from the backend
  const { removeLabel } = useLabelActions();
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<Label | null>(null);
  const [toDelete, setToDelete] = useState<Label | null>(null);

  const q = search.trim().toLowerCase();
  const shown = labels.filter((l) => !q || `${l.title} ${l.description}`.toLowerCase().includes(q));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search labels..." />
        <Button icon="add" className="ml-auto" onClick={() => setIsAdding(true)}>
          Add label
        </Button>
      </div>

      {labels.length === 0 ? (
        <EmptyList icon="sell" title="No labels yet" text="Labels help you sort tickets, e.g. shipping, returns or vip." />
      ) : (
        <table className="w-full text-[12.5px] rounded-xl overflow-hidden border border-theme-border-rim bg-theme-card">
          <thead className="text-left text-[11px] uppercase tracking-wider text-theme-text-muted bg-theme-cardalt">
            <tr>
              <th className="px-3 py-2 font-semibold">Name</th>
              <th className="px-3 py-2 font-semibold">Description</th>
              <th className="px-3 py-2 font-semibold">Sidebar</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-theme-border-subtle">
            {shown.map((label) => (
              <tr key={label.id}>
                <td className="px-3 py-2">
                  <span className="flex items-center gap-2 font-semibold text-theme-text-primary">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: label.color }} />
                    {label.title}
                  </span>
                </td>
                <td className="px-3 py-2 text-theme-text-secondary">{label.description}</td>
                <td className="px-3 py-2 text-theme-text-muted">{label.showInSidebar ? "Shown" : "Hidden"}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(label)} />
                  <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(label)} />
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-theme-text-dim">
                  No labels found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      <LabelDialog open={isAdding} onClose={() => setIsAdding(false)} />
      {editing && <LabelDialog key={editing.id} label={editing} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete label "${toDelete?.title}"?`}
        description="It will be removed from the list of labels you can add."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeLabel(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
