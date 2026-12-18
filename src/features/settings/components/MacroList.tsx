"use client";

import { useState } from "react";
import type { Macro } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { MoreMenu } from "@/components/common/MoreMenu";
import { useMacroActions, useMacros } from "../hooks/useMacros";
import { describeAction, useRuleOptions } from "../hooks/useRuleOptions";
import { MacroDialog } from "./MacroDialog";
import { EmptyList } from "./EmptyList";

// Macros: saved sets of actions agents run on a ticket with one click
export function MacroList() {
  const { macros } = useMacros(); // from the backend: public ones + your own
  const { removeMacro } = useMacroActions();
  const { macroActions: actionOptions } = useRuleOptions();
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<Macro | null>(null);
  const [toDelete, setToDelete] = useState<Macro | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="add" onClick={() => setIsAdding(true)}>
          Add macro
        </Button>
      </div>

      {macros.length === 0 ? (
        <EmptyList icon="playlist_play" title="No macros yet" text="Save the steps you repeat on tickets, like tagging, assigning and replying, and run them with one click." />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {macros.map((macro) => (
            <li key={macro.id} className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-theme-text-primary">{macro.name}</p>
                  <p className="text-[11.5px] text-theme-text-muted capitalize">{macro.visibility}</p>
                </div>
                <MoreMenu
                  items={[
                    { label: "Edit", icon: "edit", onClick: () => setEditing(macro) },
                    { label: "Delete", icon: "delete", danger: true, onClick: () => setToDelete(macro) },
                  ]}
                />
              </div>
              <ol className="list-decimal pl-5 space-y-0.5 text-[12px] text-theme-text-secondary">
                {macro.actions.map((a, i) => (
                  <li key={i} className="truncate">
                    {describeAction(actionOptions, a.type, a.value)}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      )}

      {isAdding && <MacroDialog open onClose={() => setIsAdding(false)} />}
      {editing && <MacroDialog key={editing.id} macro={editing} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete macro "${toDelete?.name}"?`}
        description="Agents will no longer be able to run it."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeMacro(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
