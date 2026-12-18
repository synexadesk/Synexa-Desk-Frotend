"use client";

import { useState } from "react";
import type { Team } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useAgents } from "../hooks/useAgents";
import { useTeamActions, useTeams } from "../hooks/useTeams";

// "Create team" (no team passed) or "Edit team": name, description, auto-assign, members
export function TeamDialog({ team, open, onClose }: { team?: Team; open: boolean; onClose: () => void }) {
  const { agents } = useAgents();
  const { teams } = useTeams();
  const { createTeam, updateTeam } = useTeamActions();
  const [name, setName] = useState(team?.name ?? "");
  const [description, setDescription] = useState(team?.description ?? "");
  const [allowAutoAssign, setAllowAutoAssign] = useState(team?.allowAutoAssign ?? true);
  const [agentIds, setAgentIds] = useState<string[]>(team?.agentIds ?? []);
  const [showErrors, setShowErrors] = useState(false);

  const nameTaken = teams.some((t) => t.name.toLowerCase() === name.trim().toLowerCase() && t.id !== team?.id);
  const nameError = !name.trim() ? "Team name is required" : nameTaken ? "A team with this name already exists" : "";

  const toggleAgent = (id: string) => setAgentIds(agentIds.includes(id) ? agentIds.filter((x) => x !== id) : [...agentIds, id]);

  const save = () => {
    if (nameError) return setShowErrors(true);
    const data = { name: name.trim(), description: description.trim(), allowAutoAssign, agentIds };
    if (team) updateTeam(team.id, data);
    else createTeam(data);
    if (!team) {
      setName("");
      setDescription("");
      setAgentIds([]);
    }
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={team ? "Edit team" : "Create team"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{team ? "Update" : "Create team"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Team name" error={showErrors ? nameError : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Shipping" className="h-8 w-full" />
        </FormField>
        <FormField label="Description">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this team handle?" className="h-8 w-full" />
        </FormField>
        <div className="flex items-center gap-3">
          <Switch checked={allowAutoAssign} onCheckedChange={setAllowAutoAssign} label="Allow auto assignment" />
          <div>
            <p className="text-[12.5px] text-theme-text-primary">Allow auto assignment for this team</p>
            <p className="text-[11.5px] text-theme-text-muted">A ticket given to this team without an agent goes to its online agent with the fewest open tickets.</p>
          </div>
        </div>
        <div>
          <p className="text-[12px] font-medium text-theme-text-primary mb-1">Agents ({agentIds.length})</p>
          <ul className="max-h-48 overflow-y-auto rounded-lg border border-theme-border-rim divide-y divide-theme-border-subtle">
            {agents.map((agent) => (
              <li key={agent.id}>
                <label className="flex items-center gap-2 px-3 py-2 text-[12.5px] text-theme-text-primary cursor-pointer hover:bg-theme-subtle">
                  <input type="checkbox" checked={agentIds.includes(agent.id)} onChange={() => toggleAgent(agent.id)} aria-label={`Add ${agent.name}`} />
                  {agent.name}
                  <span className="ml-auto text-[11px] text-theme-text-muted">{agent.email}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Dialog>
  );
}
