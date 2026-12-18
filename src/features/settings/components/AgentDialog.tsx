"use client";

import { useState } from "react";
import type { SettingsAgent } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useCustomRoles } from "../hooks/useCustomRoles";
import { useAgentActions, useAgents } from "../hooks/useAgents";

// "Add agent" (no agent passed) or "Edit agent"
export function AgentDialog({ agent, open, onClose }: { agent?: SettingsAgent; open: boolean; onClose: () => void }) {
  const { agents } = useAgents();
  const { inviteAgent, updateAgent } = useAgentActions();
  const [name, setName] = useState(agent?.name ?? "");
  const [email, setEmail] = useState(agent?.email ?? "");
  // "agent", "administrator" or "custom:<role id>" (Settings → Custom roles)
  const [role, setRole] = useState(agent?.customRoleId ? `custom:${agent.customRoleId}` : agent?.role ?? "agent");
  const { roles: customRoles } = useCustomRoles(); // Settings → Custom roles
  const roleFields = { role: (role === "administrator" ? "administrator" : "agent") as SettingsAgent["role"], customRoleId: role.startsWith("custom:") ? role.slice(7) : undefined };
  const [showErrors, setShowErrors] = useState(false);

  const emailTaken = agents.some((a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.id !== agent?.id);
  const errors = {
    name: !name.trim() ? "Name is required" : "",
    email: !/\S+@\S+\.\S+/.test(email) ? "Enter a valid email" : emailTaken ? "An agent with this email already exists" : "",
  };

  const save = () => {
    if (errors.name || errors.email) return setShowErrors(true);
    // The backend changes the role here; name and email belong to the person's own login
    if (agent) {
      updateAgent(agent.id, roleFields);
    } else {
      inviteAgent({ name: name.trim(), email: email.trim(), ...roleFields }).catch(() => {}); // errors are shown by the hook
      setName("");
      setEmail("");
      setRole("agent");
    }
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={agent ? "Edit agent" : "Add agent"}
      description={agent ? undefined : "They get an email invite to join your account."}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{agent ? "Update" : "Add agent"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Name" error={showErrors ? errors.name : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Agent's full name" className="h-8 w-full" />
        </FormField>
        <FormField label="Email" error={showErrors ? errors.email : ""}>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" className="h-8 w-full" disabled={!!agent} />
        </FormField>
        <FormField label="Role" help="Administrators can change settings. Agents can only work on tickets and comments.">
          <Select value={role} onChange={(e) => setRole(e.target.value)} className="h-8 w-full">
            <option value="agent">Agent</option>
            <option value="administrator">Administrator</option>
            {customRoles.length > 0 && (
              <optgroup label="Custom roles">
                {customRoles.map((r) => (
                  <option key={r.id} value={`custom:${r.id}`}>
                    {r.name}
                  </option>
                ))}
              </optgroup>
            )}
          </Select>
        </FormField>
      </div>
    </Dialog>
  );
}
