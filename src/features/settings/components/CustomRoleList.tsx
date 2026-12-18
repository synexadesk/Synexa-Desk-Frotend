"use client";

import { useState } from "react";
import type { CustomRole } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useCustomRoleActions, useCustomRoles } from "../hooks/useCustomRoles";
import { useAgents } from "../hooks/useAgents";
import { PERMISSIONS } from "../constants";
import { CustomRoleDialog } from "./CustomRoleDialog";
import { EmptyList } from "./EmptyList";

// Custom roles: between Agent and Administrator, with chosen permissions
export function CustomRoleList() {
  const { roles: customRoles } = useCustomRoles(); // from the backend
  const { agents } = useAgents();
  const { removeRole } = useCustomRoleActions();
  const [editing, setEditing] = useState<CustomRole | "new" | null>(null);
  const [toDelete, setToDelete] = useState<CustomRole | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="add" onClick={() => setEditing("new")}>
          Add custom role
        </Button>
      </div>

      {customRoles.length === 0 ? (
        <EmptyList icon="admin_panel_settings" title="No custom roles" text="Everyone is an Agent or an Administrator." />
      ) : (
        <ul className="space-y-2">
          {customRoles.map((r) => {
            const people = agents.filter((a) => a.customRoleId === r.id).length;
            return (
              <li key={r.id} className="p-3 rounded-xl bg-theme-card border border-theme-border-rim flex items-start gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-[13px] font-semibold text-theme-text-primary">
                    {r.name} <span className="font-normal text-[11.5px] text-theme-text-muted">· {people} agent{people === 1 ? "" : "s"}</span>
                  </p>
                  {r.description && <p className="text-[12px] text-theme-text-muted">{r.description}</p>}
                  <div className="flex flex-wrap gap-1">
                    {r.permissions.map((id) => (
                      <span key={id} className="px-1.5 py-0.5 rounded bg-theme-subtle text-[11px] text-theme-text-secondary">
                        {PERMISSIONS.find((p) => p.id === id)?.label ?? id}
                      </span>
                    ))}
                  </div>
                </div>
                <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(r)} />
                <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(r)} />
              </li>
            );
          })}
        </ul>
      )}

      {editing && <CustomRoleDialog key={editing === "new" ? "new" : editing.id} role={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        description="Agents with this role go back to the plain Agent role."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeRole(toDelete.id); // the backend takes it off its agents
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
