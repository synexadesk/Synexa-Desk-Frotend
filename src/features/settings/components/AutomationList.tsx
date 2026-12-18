"use client";

import { useState } from "react";
import type { AutomationRule } from "@/types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { MoreMenu } from "@/components/common/MoreMenu";
import { useAutomationActions, useAutomations } from "../hooks/useAutomations";
import { EVENTS, describeAction, useRuleOptions } from "../hooks/useRuleOptions";
import { showError } from "@/stores/toast-store";
import { AutomationDialog } from "./AutomationDialog";
import { EmptyList } from "./EmptyList";

// Automation: rules that run by themselves when something happens
export function AutomationList() {
  const { rules: automations } = useAutomations(); // from the backend
  const { saveRule, setRuleEnabled, removeRule } = useAutomationActions();
  const { actions: actionOptions } = useRuleOptions();
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<AutomationRule | null>(null);
  const [toDelete, setToDelete] = useState<AutomationRule | null>(null);

  const toggle = (rule: AutomationRule) => setRuleEnabled(rule.id, !rule.enabled);

  const clone = (rule: AutomationRule) => saveRule({ rule: { ...rule, name: `${rule.name} (copy)` } }).catch(showError);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="add" onClick={() => setIsAdding(true)}>
          Add automation rule
        </Button>
      </div>

      {automations.length === 0 ? (
        <EmptyList icon="bolt" title="No automation rules yet" text="Rules do repetitive work for you, like sending payment problems straight to the Billing team." />
      ) : (
        <ul className="space-y-2">
          {automations.map((rule) => (
            <li key={rule.id} className={`p-3 rounded-xl bg-theme-card border border-theme-border-rim space-y-1.5 ${rule.enabled ? "" : "opacity-70"}`}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-theme-text-primary">{rule.name}</p>
                  <p className="text-[12px] text-theme-text-muted">{rule.description}</p>
                </div>
                <span className="text-[11px] text-theme-text-muted">{rule.enabled ? "Active" : "Off"}</span>
                <Switch checked={rule.enabled} onCheckedChange={() => toggle(rule)} label={`Toggle ${rule.name}`} />
                <MoreMenu
                  items={[
                    { label: "Edit", icon: "edit", onClick: () => setEditing(rule) },
                    { label: "Clone", icon: "content_copy", onClick: () => clone(rule) },
                    { label: "Delete", icon: "delete", danger: true, onClick: () => setToDelete(rule) },
                  ]}
                />
              </div>
              <p className="text-[11.5px] text-theme-text-secondary">
                <b>When</b> {EVENTS.find((e) => e.id === rule.event)?.label.toLowerCase()} · <b>if {rule.match}</b> of {rule.conditions.length} condition(s) ·{" "}
                <b>then</b> {rule.actions.map((a) => describeAction(actionOptions, a.type, a.value)).join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}

      {isAdding && <AutomationDialog open onClose={() => setIsAdding(false)} />}
      {editing && <AutomationDialog key={editing.id} rule={editing} open onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        description="This rule will stop running."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeRule(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
