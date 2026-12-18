"use client";

import { useState } from "react";
import type { Team } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { MoreMenu } from "@/components/common/MoreMenu";
import { useAgents } from "../hooks/useAgents";
import { useTeamActions, useTeams } from "../hooks/useTeams";
import { TeamDialog } from "./TeamDialog";
import { initials } from "./AgentList";
import { EmptyList } from "./EmptyList";

// Teams: groups of agents (Support, Shipping...). Tickets can be assigned to a team.
export function TeamList() {
  const { teams } = useTeams(); // from the backend
  const { agents } = useAgents();
  const { removeTeam } = useTeamActions();
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<Team | null>(null);
  const [toDelete, setToDelete] = useState<Team | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="group_add" onClick={() => setIsAdding(true)}>
          Create team
        </Button>
      </div>

      {teams.length === 0 ? (
        <EmptyList icon="groups" title="No teams yet" text="Teams let you group agents, e.g. Shipping or Returns, and assign tickets to the whole group." />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {teams.map((team) => {
            const members = agents.filter((a) => team.agentIds.includes(a.id));
            return (
              <li key={team.id} className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] font-semibold text-theme-text-primary">{team.name}</p>
                    <p className="text-[12px] text-theme-text-muted">{team.description || "No description"}</p>
                  </div>
                  <MoreMenu
                    items={[
                      { label: "Edit team", icon: "edit", onClick: () => setEditing(team) },
                      { label: "Delete team", icon: "delete", danger: true, onClick: () => setToDelete(team) },
                    ]}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {members.slice(0, 5).map((m) => (
                      <span key={m.id} title={m.name} className="w-7 h-7 rounded-full bg-theme-subtle ring-2 ring-theme-card flex items-center justify-center text-[10px] font-bold text-theme-text-primary">
                        {initials(m.name)}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11.5px] text-theme-text-muted">{members.length} {members.length === 1 ? "agent" : "agents"}</span>
                  {team.allowAutoAssign && <span className="ml-auto px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-semibold">Auto-assign on</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <TeamDialog open={isAdding} onClose={() => setIsAdding(false)} />
      {editing && <TeamDialog key={editing.id} team={editing} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete team "${toDelete?.name}"?`}
        description="Agents stay in the account. Tickets assigned to this team keep their agent."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeTeam(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
