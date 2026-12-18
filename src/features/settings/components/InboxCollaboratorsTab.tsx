"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { Switch } from "@/components/ui/switch";
import { useInboxActions } from "../hooks/useInboxes";
import { useAgents } from "../hooks/useAgents";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";

// Inbox → Collaborators: which agents work in this inbox + auto-assignment
export function InboxCollaboratorsTab({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const { agents } = useAgents(); // from the backend
  const [ids, setIds] = useState(inbox.collaboratorIds);
  const [autoAssign, setAutoAssign] = useState(inbox.autoAssign);
  const [saved, setSaved] = useState(false);

  const toggle = (id: string) => {
    setIds(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    setSaved(false);
  };

  const save = async () => {
    const isSaved = await updateInbox(inbox.id, { collaboratorIds: ids, autoAssign }); // false = refused (the reason is shown)
    if (!isSaved) return;
    setSaved(true);
  };

  return (
    <SettingsCard title="Agents" description="Only these agents see and reply to tickets from this inbox.">
      <ul className="rounded-lg border border-theme-border-rim divide-y divide-theme-border-subtle">
        {agents.map((agent) => (
          <li key={agent.id}>
            <label className="flex items-center gap-2 px-3 py-2 text-[12.5px] text-theme-text-primary cursor-pointer hover:bg-theme-subtle">
              <input type="checkbox" checked={ids.includes(agent.id)} onChange={() => toggle(agent.id)} aria-label={`Add ${agent.name} to inbox`} />
              {agent.name}
              <span className="ml-auto text-[11px] text-theme-text-muted capitalize">{agent.role}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex items-start gap-3">
        <Switch checked={autoAssign} onCheckedChange={(on) => { setAutoAssign(on); setSaved(false); }} label="Auto assignment" />
        <div>
          <p className="text-[12.5px] font-medium text-theme-text-primary">Auto assignment</p>
          <p className="text-[11.5px] text-theme-text-muted">New tickets are shared between the online agents above, one by one.</p>
        </div>
      </div>
      <SaveRow onSave={save} saved={saved} disabled={ids.length === 0} />
      {ids.length === 0 && <p className="text-[11.5px] text-rose-500">Add at least one agent.</p>}
    </SettingsCard>
  );
}
