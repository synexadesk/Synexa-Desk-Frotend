"use client";

import { useState } from "react";
import type { AutomationAction, AutomationCondition, AutomationRule } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useAutomationActions } from "../hooks/useAutomations";
import { EVENTS, useRuleOptions } from "../hooks/useRuleOptions";
import { RuleRows, rowsComplete } from "./RuleRows";

// "Add automation rule" or edit one: WHEN event → IF conditions → THEN actions
export function AutomationDialog({ rule, open, onClose }: { rule?: AutomationRule; open: boolean; onClose: () => void }) {
  const { saveRule, isSaving } = useAutomationActions();
  const [saveError, setSaveError] = useState("");
  const { conditions: conditionOptions, actions: actionOptions } = useRuleOptions();
  const [name, setName] = useState(rule?.name ?? "");
  const [description, setDescription] = useState(rule?.description ?? "");
  const [event, setEvent] = useState<AutomationRule["event"]>(rule?.event ?? "ticket_created");
  const [match, setMatch] = useState<AutomationRule["match"]>(rule?.match ?? "all");
  const [conditions, setConditions] = useState<AutomationCondition[]>(rule?.conditions ?? [{ attribute: "message", operator: "contains", value: "" }]);
  const [actions, setActions] = useState<AutomationAction[]>(rule?.actions ?? [{ type: "assign_team", value: "" }]);
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    name: !name.trim() ? "Rule name is required" : "",
    conditions: !rowsComplete(conditions, conditionOptions, "attribute") ? "Fill in every condition" : "",
    actions: !rowsComplete(actions, actionOptions, "type") ? "Fill in every action" : "",
  };

  const save = async () => {
    if (errors.name || errors.conditions || errors.actions) return setShowErrors(true);
    const data = { name: name.trim(), description: description.trim(), event, match, conditions, actions, enabled: rule?.enabled ?? true };
    try {
      await saveRule({ id: rule?.id, rule: data });
    } catch (error) {
      return setSaveError(error instanceof Error ? error.message : "Could not save");
    }
    setSaveError("");
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={rule ? "Edit automation rule" : "Add automation rule"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {isSaving ? "Saving…" : rule ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Rule name" error={showErrors ? errors.name : ""}>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Payment problems go to Billing" className="h-8 w-full" />
          </FormField>
          <FormField label="Description">
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this rule do?" className="h-8 w-full" />
          </FormField>
        </div>

        <FormField label="When">
          <Select value={event} onChange={(e) => setEvent(e.target.value as AutomationRule["event"])} className="h-8 w-56" aria-label="Event">
            {EVENTS.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.label}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[12px] font-medium text-theme-text-primary">
            If
            <Select value={match} onChange={(e) => setMatch(e.target.value as AutomationRule["match"])} className="h-7" aria-label="Match">
              <option value="all">all</option>
              <option value="any">any</option>
            </Select>
            of these are true
          </div>
          <RuleRows kind="condition" rows={conditions} options={conditionOptions} onChange={setConditions} newRow={() => ({ attribute: "status", operator: "equal_to" as const, value: "" })} />
          {showErrors && errors.conditions && <p className="text-[11px] text-rose-500">{errors.conditions}</p>}
        </div>

        <div className="space-y-2">
          <p className="text-[12px] font-medium text-theme-text-primary">Then</p>
          <RuleRows kind="action" rows={actions} options={actionOptions} onChange={setActions} newRow={() => ({ type: "add_label", value: "" })} />
          {showErrors && errors.actions && <p className="text-[11px] text-rose-500">{errors.actions}</p>}
          {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
        </div>
      </div>
    </Dialog>
  );
}
