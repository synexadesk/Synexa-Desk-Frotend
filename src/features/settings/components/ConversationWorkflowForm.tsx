"use client";

import { useState } from "react";
import Link from "next/link";
import type { CustomAttribute } from "@/types";
import { showError } from "@/stores/toast-store";
import { useCustomAttributeActions, useCustomAttributes } from "../hooks/useCustomAttributes";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";

// Conversation workflow: ticket fields an agent must fill before the ticket can be solved
// (saved on each field as "required before solving", see Custom attributes)
export function ConversationWorkflowForm() {
  const { attributes, isLoading } = useCustomAttributes();
  const ticketFields = attributes.filter((a) => a.model === "conversation");
  if (isLoading) return <p className="text-[12.5px] text-theme-text-muted">Loading…</p>;
  // key: start again from the saved choice when the fields change
  return <RequiredFields key={ticketFields.map((f) => `${f.id}:${f.requiredBeforeSolve}`).join()} ticketFields={ticketFields} />;
}

function RequiredFields({ ticketFields }: { ticketFields: CustomAttribute[] }) {
  const { saveAttribute } = useCustomAttributeActions();
  const [required, setRequired] = useState(ticketFields.filter((f) => f.requiredBeforeSolve).map((f) => f.key));
  const [saved, setSaved] = useState(false);

  const toggle = (key: string) => {
    setRequired(required.includes(key) ? required.filter((k) => k !== key) : [...required, key]);
    setSaved(false);
  };

  // Only the fields whose choice changed are saved
  const save = async () => {
    const changed = ticketFields.filter((f) => !!f.requiredBeforeSolve !== required.includes(f.key));
    for (const field of changed) {
      await saveAttribute({ id: field.id, attribute: { ...field, requiredBeforeSolve: required.includes(field.key) } });
    }
    setSaved(true);
  };

  return (
    <SettingsCard title="Required before solving" description="Agents must fill these ticket fields before they can mark a ticket Solved.">
      {ticketFields.length === 0 ? (
        <p className="text-[12px] text-theme-text-muted">
          No ticket fields yet. Add some in{" "}
          <Link href="/settings/custom-attributes" className="underline text-theme-text-primary">
            Custom attributes
          </Link>{" "}
          (Conversation).
        </p>
      ) : (
        <ul className="divide-y divide-theme-border-subtle">
          {ticketFields.map((f) => (
            <li key={f.id}>
              <label className="flex items-center gap-3 py-2 cursor-pointer">
                <input type="checkbox" checked={required.includes(f.key)} onChange={() => toggle(f.key)} className="accent-emerald-600" aria-label={`Require ${f.displayName}`} />
                <span className="flex-1">
                  <span className="block text-[12.5px] font-medium text-theme-text-primary">{f.displayName}</span>
                  <span className="block text-[11px] text-theme-text-muted font-mono">
                    {f.key} · {f.type}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <SaveRow saved={saved} onSave={() => save().catch(showError)} />
    </SettingsCard>
  );
}
