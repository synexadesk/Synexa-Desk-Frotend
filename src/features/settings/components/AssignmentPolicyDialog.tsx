"use client";

import { useState } from "react";
import type { AssignmentPolicy } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useAssignmentPolicies, useAssignmentPolicyActions } from "../hooks/useAssignmentPolicies";
import { useInboxes } from "../hooks/useInboxes";
import { RadioChoice } from "./RadioChoice";

const METHODS = [
  { id: "round_robin", title: "Take turns (round robin)", text: "Each new ticket goes to the next online agent in line." },
  { id: "balanced", title: "Least busy first (balanced)", text: "Each new ticket goes to the online agent with the fewest open tickets." },
] as const;

// Create or edit an assignment policy: how new tickets are shared between agents
export function AssignmentPolicyDialog({ policy, onClose }: { policy?: AssignmentPolicy; onClose: () => void }) {
  const { savePolicy, isSaving } = useAssignmentPolicyActions();
  const { inboxes } = useInboxes();
  const { policies } = useAssignmentPolicies();
  const [saveError, setSaveError] = useState("");
  const [name, setName] = useState(policy?.name ?? "");
  const [method, setMethod] = useState<AssignmentPolicy["method"]>(policy?.method ?? "round_robin");
  const [capacity, setCapacity] = useState(String(policy?.agentCapacity ?? 10));
  const [inboxIds, setInboxIds] = useState<string[]>(policy?.inboxIds ?? []);
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    name: !name.trim() ? "Name is required" : "",
    capacity: !(Number(capacity) >= 1 && Number(capacity) <= 100) ? "Enter a number from 1 to 100" : "",
    inboxes: inboxIds.length === 0 ? "Pick at least one inbox" : "",
  };

  // An inbox has one policy: picking an inbox of another policy moves it here
  const otherPolicy = (inboxId: string) => policies.find((p) => p.id !== policy?.id && p.inboxIds.includes(inboxId));
  const movedFrom = [...new Set(inboxIds.map((id) => otherPolicy(id)?.name).filter(Boolean))];

  // When the policy is used in this inbox (shown under its name)
  const whenUsed = (inbox: (typeof inboxes)[number]) =>
    inbox.assistantId ? "Captain AI answers first; the policy picks the agent when the AI hands over" : !inbox.autoAssign ? "Auto-assign is off in this inbox: the policy does nothing here" : "";

  const save = async () => {
    if (errors.name || errors.capacity || errors.inboxes || isSaving) return setShowErrors(true);
    try {
      await savePolicy({ id: policy?.id, policy: { name: name.trim(), method, agentCapacity: Number(capacity), inboxIds, enabled: policy?.enabled ?? true } });
      onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save");
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={policy ? "Edit assignment policy" : "Add assignment policy"}
      description="Decides which agent gets a new ticket. Only online agents get tickets. It works in inboxes with auto-assign on (Settings → Inboxes)."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {isSaving ? "Saving…" : policy ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Name" error={showErrors ? errors.name : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Chats: take turns" className="h-8 w-full" />
        </FormField>
        <RadioChoice label="How to share tickets" options={METHODS} value={method} onChange={setMethod} />
        <FormField label="Max open tickets per agent" help="An agent at this number gets no new tickets until one is solved." error={showErrors ? errors.capacity : ""}>
          <Input value={capacity} onChange={(e) => setCapacity(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="h-8 w-32" />
        </FormField>
        <FormField label="Inboxes" error={showErrors ? errors.inboxes : ""}>
          <div className="grid grid-cols-2 gap-1.5">
            {inboxes.map((inbox) => {
              const other = otherPolicy(inbox.id);
              const note = [other ? `In "${other.name}"` : "", whenUsed(inbox)].filter(Boolean).join(" · ");
              return (
                <label key={inbox.id} className="flex items-start gap-2 text-[12.5px] text-theme-text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inboxIds.includes(inbox.id)}
                    onChange={() => setInboxIds(inboxIds.includes(inbox.id) ? inboxIds.filter((id) => id !== inbox.id) : [...inboxIds, inbox.id])}
                    className="accent-emerald-600 mt-0.5"
                  />
                  <span>
                    {inbox.name}
                    {note && <span className="block text-[11px] text-theme-text-muted">{note}</span>}
                  </span>
                </label>
              );
            })}
          </div>
        </FormField>
        {movedFrom.length > 0 && (
          <p className="text-[11.5px] text-amber-600 dark:text-amber-400">
            An inbox has only one policy. Saving moves the inboxes marked &quot;In …&quot; out of {movedFrom.map((name) => `"${name}"`).join(", ")} and into this policy.
          </p>
        )}
        {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
      </div>
    </Dialog>
  );
}
