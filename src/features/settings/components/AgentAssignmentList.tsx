"use client";

import { useState } from "react";
import type { AssignmentPolicy } from "@/types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useAssignmentPolicies, useAssignmentPolicyActions } from "../hooks/useAssignmentPolicies";
import { useInboxes } from "../hooks/useInboxes";
import { AssignmentPolicyDialog } from "./AssignmentPolicyDialog";
import { EmptyList } from "./EmptyList";

// Teams → Agent assignment: policies that decide who gets a new ticket
export function AgentAssignmentList() {
  const { policies: assignmentPolicies } = useAssignmentPolicies(); // from the backend
  const { setPolicyEnabled, removePolicy } = useAssignmentPolicyActions();
  const { inboxes } = useInboxes();
  const [editing, setEditing] = useState<AssignmentPolicy | "new" | null>(null);
  const [toDelete, setToDelete] = useState<AssignmentPolicy | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="add" onClick={() => setEditing("new")}>
          Add policy
        </Button>
      </div>

      {assignmentPolicies.length === 0 ? (
        <EmptyList
          icon="assignment_ind"
          title="No assignment policies"
          text="Without a policy, inboxes with auto-assign on give each new ticket to the online agent with the fewest open tickets. Add a policy to take turns or to set a limit per agent."
        />
      ) : (
        <ul className="space-y-2">
          {assignmentPolicies.map((p) => (
            <li key={p.id} className={`p-3 rounded-xl bg-theme-card border border-theme-border-rim ${p.enabled ? "" : "opacity-70"}`}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-theme-text-primary">{p.name}</p>
                  <p className="text-[12px] text-theme-text-muted">
                    {p.method === "round_robin" ? "Take turns" : "Least busy first"} · max {p.agentCapacity} open tickets per agent
                  </p>
                  {p.inboxIds.length ? (
                    <p className="text-[11.5px] text-theme-text-secondary">Inboxes: {p.inboxIds.map((id) => inboxes.find((i) => i.id === id)?.name ?? id).join(", ")}</p>
                  ) : (
                    // e.g. its last inbox was moved to another policy
                    <p className="text-[11.5px] text-amber-600 dark:text-amber-400">No inboxes: this policy does nothing until you add one.</p>
                  )}
                </div>
                <Switch
                  checked={p.enabled}
                  onCheckedChange={(on) => setPolicyEnabled(p.id, on)}
                  label={`Toggle ${p.name}`}
                />
                <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(p)} />
                <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(p)} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && <AssignmentPolicyDialog key={editing === "new" ? "new" : editing.id} policy={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        description="Its inboxes go back to the default: each new ticket goes to the online agent with the fewest open tickets (when the inbox has auto-assign on)."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removePolicy(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
