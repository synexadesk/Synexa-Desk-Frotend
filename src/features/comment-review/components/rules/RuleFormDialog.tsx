"use client";

import { useState } from "react";
import type { RoutingRule } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCreateRule, useUpdateRule } from "../../hooks/useRules";
import {
  INTENT_META,
  INTENT_ORDER,
  PLATFORM_META,
  PLATFORM_ORDER,
  RULE_ACTION_META,
  RULE_ACTION_ORDER,
  STATUS_META,
} from "../../constants";

interface RuleFormDialogProps {
  open: boolean;
  /** Existing rule to edit; omit to create */
  rule?: RoutingRule;
  onClose: () => void;
}

const EMPTY: Omit<RoutingRule, "id"> = {
  intent: "question",
  action: "public_reply",
  threshold: 75,
  platform: "all",
  enabled: true,
};

export function RuleFormDialog({ open, rule, onClose }: RuleFormDialogProps) {
  // Parent remounts this dialog per rule (via key), so initial state is enough.
  const [draft, setDraft] = useState<Omit<RoutingRule, "id">>(rule ? { ...rule } : EMPTY);
  const create = useCreateRule();
  const update = useUpdateRule();
  const mutation = rule ? update : create;

  const save = () => {
    const done = { onSuccess: onClose };
    if (rule) update.mutate({ id: rule.id, patch: draft }, done);
    else create.mutate(draft, done);
  };

  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => setDraft((d) => ({ ...d, [key]: value }));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={rule ? "Edit routing rule" : "New routing rule"}
      description="Rules fire only when AI confidence meets the threshold. Platform-specific rules override “All platforms”."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={save} disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : rule ? "Save changes" : "Create rule"}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Intent">
          <Select className="w-full" value={draft.intent} onChange={(e) => set("intent", e.target.value as RoutingRule["intent"])}>
            {INTENT_ORDER.map((i) => (
              <option key={i} value={i}>
                {INTENT_META[i].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Platform">
          <Select className="w-full" value={draft.platform} onChange={(e) => set("platform", e.target.value as RoutingRule["platform"])}>
            <option value="all">All platforms</option>
            {PLATFORM_ORDER.map((p) => (
              <option key={p} value={p}>
                {PLATFORM_META[p].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Action" className="sm:col-span-2">
          <Select className="w-full" value={draft.action} onChange={(e) => set("action", e.target.value as RoutingRule["action"])}>
            {RULE_ACTION_ORDER.map((a) => (
              <option key={a} value={a}>
                {RULE_ACTION_META[a].label} → {STATUS_META[RULE_ACTION_META[a].resultingStatus].label}
              </option>
            ))}
          </Select>
          <p className="mt-1 text-[10.5px] text-theme-text-muted">{RULE_ACTION_META[draft.action].description}</p>
        </Field>
        <Field label={`Confidence threshold · ${draft.threshold}%`} className="sm:col-span-2">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={draft.threshold}
            onChange={(e) => set("threshold", Number(e.target.value))}
            className="w-full accent-zinc-900 dark:accent-zinc-100"
            aria-label="Confidence threshold"
          />
        </Field>
        <label className="flex items-center gap-2 text-[11.5px] text-theme-text-secondary">
          <Switch checked={draft.enabled} onCheckedChange={(v) => set("enabled", v)} label="Rule enabled" />
          Enabled
        </label>
      </div>
      {mutation.isError && (
        <p className="mt-3 text-[11px] text-rose-600 dark:text-rose-400" role="alert">
          {mutation.error.message}
        </p>
      )}
    </Dialog>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="block text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">{label}</span>
      {children}
    </label>
  );
}
