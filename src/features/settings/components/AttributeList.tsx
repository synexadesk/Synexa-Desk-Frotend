"use client";

import { useState } from "react";
import type { CustomAttribute } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useCustomAttributeActions, useCustomAttributes } from "../hooks/useCustomAttributes";
import { AttributeDialog } from "./AttributeDialog";
import { EmptyList } from "./EmptyList";

// Custom attributes: extra fields on contacts or on conversations (tickets)
export function AttributeList() {
  const { attributes } = useCustomAttributes(); // from the backend
  const { removeAttribute } = useCustomAttributeActions();
  const [model, setModel] = useState<CustomAttribute["model"]>("contact");
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<CustomAttribute | null>(null);
  const [toDelete, setToDelete] = useState<CustomAttribute | null>(null);

  const shown = attributes.filter((a) => a.model === model);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex gap-1 p-0.5 rounded-lg bg-theme-subtle">
          {(["contact", "conversation"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModel(m)}
              className={`px-3 py-1 rounded-md text-[12px] font-semibold capitalize cursor-pointer ${model === m ? "bg-theme-card text-theme-text-primary shadow-sm" : "text-theme-text-muted"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <Button icon="add" className="ml-auto" onClick={() => setIsAdding(true)}>
          Add custom attribute
        </Button>
      </div>

      {shown.length === 0 ? (
        <EmptyList icon="data_object" title={`No ${model} attributes yet`} text="Custom attributes store extra details, like a customer's tier or an order number." />
      ) : (
        <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
          {shown.map((attr) => (
            <li key={attr.id} className="flex items-center gap-3 p-3">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-theme-text-primary">{attr.displayName}</p>
                <p className="text-[11.5px] text-theme-text-muted">
                  <span className="font-mono">{attr.key}</span> · {attr.description || "No description"}
                </p>
                {attr.type === "list" && <p className="text-[11px] text-theme-text-dim">Options: {attr.values.join(", ")}</p>}
              </div>
              <span className="px-2 py-0.5 rounded bg-theme-subtle text-[11px] font-semibold text-theme-text-secondary capitalize">{attr.type}</span>
              <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(attr)} />
              <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(attr)} />
            </li>
          ))}
        </ul>
      )}

      <AttributeDialog key={model} model={model} open={isAdding} onClose={() => setIsAdding(false)} />
      {editing && <AttributeDialog key={editing.id} attribute={editing} model={editing.model} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.displayName}"?`}
        description="The values saved in this field will be lost."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeAttribute(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
