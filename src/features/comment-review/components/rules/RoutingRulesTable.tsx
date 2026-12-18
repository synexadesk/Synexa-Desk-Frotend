"use client";

import { useState } from "react";
import type { RoutingRule } from "@/types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { useDeleteRule, useRules, useUpdateRule } from "../../hooks/useRules";
import { INTENT_META, PLATFORM_META, RULE_ACTION_META, STATUS_META } from "../../constants";
import { IntentChip } from "../CommentBadges";
import { RuleFormDialog } from "./RuleFormDialog";
import { RuleTestDialog } from "./RuleTestDialog";

type DialogState =
  | { kind: "create" }
  | { kind: "edit"; rule: RoutingRule }
  | { kind: "test"; rule: RoutingRule }
  | { kind: "delete"; rule: RoutingRule }
  | null;

export function RoutingRulesTable({ canEdit }: { canEdit: boolean }) {
  const { data: rules, isLoading, error, refetch } = useRules();
  const update = useUpdateRule();
  const remove = useDeleteRule();
  const [dialog, setDialog] = useState<DialogState>(null);

  if (isLoading) {
    return (
      <div className="space-y-1.5" aria-busy="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    );
  }
  if (error) return <ErrorState error={error.message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-2">
      {canEdit && (
        <div className="flex justify-end">
          <Button size="sm" icon="add" onClick={() => setDialog({ kind: "create" })}>
            Add rule
          </Button>
        </div>
      )}

      {!rules?.length ? (
        <EmptyState icon="rule" title="No routing rules" message="Every comment will go to Needs Human until a rule is added." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-theme-border-subtle bg-theme-card">
          <table className="w-full min-w-[640px] text-left text-[11.5px]">
            <thead className="bg-theme-panel text-[10px] uppercase tracking-wider text-theme-text-dim font-mono">
              <tr>
                <th scope="col" className="px-3 py-2 font-bold">Intent</th>
                <th scope="col" className="px-3 py-2 font-bold">Action</th>
                <th scope="col" className="px-3 py-2 font-bold">Confidence threshold</th>
                <th scope="col" className="px-3 py-2 font-bold">Platform</th>
                <th scope="col" className="px-3 py-2 font-bold">On / Off</th>
                <th scope="col" className="px-3 py-2 font-bold text-right"><span className="sr-only">Row actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id} className={`border-t border-theme-border-subtle ${rule.enabled ? "" : "opacity-60"}`}>
                  <td className="px-3 py-2"><IntentChip intent={rule.intent} /></td>
                  <td className="px-3 py-2">
                    <div className="font-medium text-theme-text-primary">{RULE_ACTION_META[rule.action].label}</div>
                    <div className="text-[10.5px] text-theme-text-muted">→ {STATUS_META[RULE_ACTION_META[rule.action].resultingStatus].label}</div>
                  </td>
                  <td className="px-3 py-2 font-mono text-theme-text-secondary">≥ {rule.threshold}%</td>
                  <td className="px-3 py-2 text-theme-text-secondary">
                    {rule.platform === "all" ? "All platforms" : PLATFORM_META[rule.platform].label}
                  </td>
                  <td className="px-3 py-2">
                    <Switch
                      checked={rule.enabled}
                      disabled={!canEdit}
                      label={`${rule.enabled ? "Disable" : "Enable"} ${INTENT_META[rule.intent].label} rule`}
                      onCheckedChange={(enabled) => update.mutate({ id: rule.id, patch: { enabled } })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="secondary" icon="science" onClick={() => setDialog({ kind: "test", rule })}>
                        Test
                      </Button>
                      {canEdit && (
                        <>
                          <Button size="icon" variant="ghost" icon="edit" aria-label="Edit rule" onClick={() => setDialog({ kind: "edit", rule })} />
                          <Button size="icon" variant="ghost" icon="delete" aria-label="Delete rule" className="hover:!text-rose-500" onClick={() => setDialog({ kind: "delete", rule })} />
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {update.isError && (
        <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
          {update.error.message}
        </p>
      )}

      {(dialog?.kind === "create" || dialog?.kind === "edit") && (
        <RuleFormDialog
          key={dialog.kind === "edit" ? dialog.rule.id : "new"}
          open
          rule={dialog.kind === "edit" ? dialog.rule : undefined}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "test" && <RuleTestDialog key={dialog.rule.id} open rule={dialog.rule} onClose={() => setDialog(null)} />}
      <ConfirmDialog
        open={dialog?.kind === "delete"}
        title="Delete routing rule?"
        description={
          dialog?.kind === "delete"
            ? `Comments with intent “${INTENT_META[dialog.rule.intent].label}” will go to Needs Human unless another rule matches.`
            : ""
        }
        confirmLabel="Delete rule"
        destructive
        isPending={remove.isPending}
        onConfirm={() => dialog?.kind === "delete" && remove.mutate(dialog.rule.id, { onSettled: () => setDialog(null) })}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
