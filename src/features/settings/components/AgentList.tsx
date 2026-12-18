"use client";

import { useState } from "react";
import type { SettingsAgent } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { SearchInput } from "@/components/common/SearchInput";
import { useCustomRoles } from "../hooks/useCustomRoles";
import { useAgentActions, useAgents } from "../hooks/useAgents";
import { useAuth } from "@/providers/AuthProvider";
import { AgentDialog } from "./AgentDialog";

const AVAILABILITY_DOT = { online: "bg-emerald-500", busy: "bg-amber-500", offline: "bg-zinc-400" };
// You can't delete yourself

export const initials = (name: string) =>
  name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

// Agents: everyone who can log in, their role and status
export function AgentList() {
  const { agents } = useAgents(); // from the backend
  const { removeAgent, resendInvite } = useAgentActions();
  const { roles: customRoles } = useCustomRoles(); // Settings → Custom roles
  const ME = useAuth().user?.memberId;
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<SettingsAgent | null>(null);
  const [toDelete, setToDelete] = useState<SettingsAgent | null>(null);

  const q = search.trim().toLowerCase();
  const shown = agents.filter((a) => !q || `${a.name} ${a.email}`.toLowerCase().includes(q));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search agents..." />
        <Button icon="person_add" className="ml-auto" onClick={() => setIsAdding(true)}>
          Add agent
        </Button>
      </div>

      <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
        {shown.map((agent) => (
          <li key={agent.id} className="flex items-center gap-3 p-3">
            <span className="relative w-9 h-9 rounded-full bg-theme-subtle flex items-center justify-center text-[12px] font-bold text-theme-text-primary flex-shrink-0">
              {initials(agent.name)}
              <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-theme-card ${AVAILABILITY_DOT[agent.availability]}`} title={agent.availability} />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-theme-text-primary">
                {agent.name} {agent.id === ME && <span className="text-[11px] font-normal text-theme-text-muted">(you)</span>}
              </p>
              <p className="text-[11.5px] text-theme-text-muted truncate">{agent.email}</p>
            </div>
            {!agent.verified && <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10.5px] font-semibold">Invite pending</span>}
            {/* Custom role names show exactly as typed; built-in roles are capitalized */}
            <span className="w-28 text-[12px] text-theme-text-secondary">
              {customRoles.find((r) => r.id === agent.customRoleId)?.name ?? <span className="capitalize">{agent.role}</span>}
            </span>
            {!agent.verified && <Button size="icon" variant="ghost" icon="forward_to_inbox" title="Resend invite email" onClick={() => resendInvite(agent.id)} />}
            <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(agent)} />
            <Button size="icon" variant="ghost" icon="delete" title="Delete" disabled={agent.id === ME} onClick={() => setToDelete(agent)} />
          </li>
        ))}
        {shown.length === 0 && <li className="p-6 text-center text-[12px] text-theme-text-dim">No agents found.</li>}
      </ul>

      <AgentDialog open={isAdding} onClose={() => setIsAdding(false)} />
      {editing && <AgentDialog key={editing.id} agent={editing} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete ${toDelete?.name}?`}
        description="They will lose access to the account. Their tickets stay, but become unassigned."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeAgent(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
