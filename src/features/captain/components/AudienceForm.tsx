"use client";

import { useState } from "react";
import type { Assistant, AudienceCondition } from "@/types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { AUDIENCE_ATTRIBUTES, AUDIENCE_OPERATORS } from "../constants";
import { SettingsSection } from "./SettingsSection";
import { RadioCard } from "./RadioCard";
import { SaveBar } from "./SaveBar";

// Settings → Audience: answer everyone, or only customers matching conditions
export function AudienceForm() {
  const { currentAssistant: assistant } = useCaptainAssistants();
  if (!assistant) return null;
  return <Form key={assistant.id} assistant={assistant} />;
}

let conditionCounter = 0;

function Form({ assistant }: { assistant: Assistant }) {
  const { updateAssistant } = useCaptainActions();
  const [audience, setAudience] = useState(assistant.audience);
  const [saved, setSaved] = useState(false);
  const [showError, setShowError] = useState(false);

  const change = (changes: Partial<Assistant["audience"]>) => {
    setAudience({ ...audience, ...changes });
    setSaved(false);
  };

  const addCondition = () =>
    change({ conditions: [...audience.conditions, { id: `cond-${Date.now()}-${conditionCounter++}`, attribute: "browser_language", operator: "equal_to", value: "" }] });

  const updateCondition = (id: string, changes: Partial<AudienceCondition>) =>
    change({ conditions: audience.conditions.map((c) => (c.id === id ? { ...c, ...changes } : c)) });

  const removeCondition = (id: string) => change({ conditions: audience.conditions.filter((c) => c.id !== id) });

  const save = async () => {
    if (audience.mode === "specific" && audience.conditions.length === 0) {
      setShowError(true);
      return;
    }
    setShowError(false);
    if (await updateAssistant(assistant.id, { audience })) setSaved(true);
  };

  return (
    <div className="space-y-6">
      <SettingsSection title="Audience" description="Choose whether this assistant responds to everyone or only to a specific audience.">
        <div className="space-y-2" role="radiogroup" aria-label="Audience">
          <RadioCard label="Everyone" description="Captain responds to every conversation in connected inboxes." selected={audience.mode === "everyone"} onSelect={() => change({ mode: "everyone" })} />
          <RadioCard label="Specific audience" description="Captain responds only to customers who match the conditions below." selected={audience.mode === "specific"} onSelect={() => change({ mode: "specific" })} />
        </div>
      </SettingsSection>

      {audience.mode === "specific" && (
        <div className="space-y-3 p-3 rounded-xl bg-theme-cardalt border border-theme-border-subtle">
          <div className="flex items-center gap-2 text-[12px] text-theme-text-primary">
            Match
            <Select value={audience.match} onChange={(e) => change({ match: e.target.value as "all" | "any" })} className="h-7" aria-label="Match">
              <option value="all">all</option>
              <option value="any">any</option>
            </Select>
            of the following
          </div>

          {audience.conditions.length === 0 && (
            <div className="text-center py-4">
              <p className="text-[12.5px] font-semibold text-theme-text-primary">No conditions yet</p>
              <p className="text-[11.5px] text-theme-text-muted">Add a condition to target specific customers.</p>
            </div>
          )}

          {audience.conditions.map((condition) => (
            <div key={condition.id} className="flex items-center gap-2">
              <Select value={condition.attribute} onChange={(e) => updateCondition(condition.id, { attribute: e.target.value as AudienceCondition["attribute"], value: "" })} className="h-8" aria-label="Attribute">
                {["Conversation", "Contact attributes"].map((group) => (
                  <optgroup key={group} label={group}>
                    {AUDIENCE_ATTRIBUTES.filter((a) => a.group === group).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Select>
              <Select value={condition.operator} onChange={(e) => updateCondition(condition.id, { operator: e.target.value as AudienceCondition["operator"] })} className="h-8" aria-label="Operator">
                {AUDIENCE_OPERATORS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
              {condition.attribute === "logged_in" ? (
                <Select value={condition.value} onChange={(e) => updateCondition(condition.id, { value: e.target.value })} className="h-8 flex-1" aria-label="Value">
                  <option value="">Choose…</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Select>
              ) : (
                <Input value={condition.value} onChange={(e) => updateCondition(condition.id, { value: e.target.value })} placeholder="Value, e.g. ur" className="h-8 flex-1" aria-label="Value" />
              )}
              <button type="button" onClick={() => removeCondition(condition.id)} title="Remove condition" className="w-8 h-8 rounded-lg text-theme-text-muted hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer">
                <span className="material-symbols-outlined text-[17px]">delete</span>
              </button>
            </div>
          ))}

          <Button variant="secondary" size="sm" icon="add" onClick={addCondition}>
            Add condition
          </Button>
          {showError && <p className="text-[11.5px] text-rose-500">Add at least one condition for a specific audience.</p>}
        </div>
      )}

      <SaveBar onSave={save} saved={saved} />
    </div>
  );
}
