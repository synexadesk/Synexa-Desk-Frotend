"use client";

import { useState } from "react";
import type { MessageTemplate } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useTemplateActions, useTemplates } from "../hooks/useTemplates";
import { useInboxes } from "../hooks/useInboxes";
import { TemplateDialog } from "./TemplateDialog";
import { EmptyList } from "./EmptyList";

const STATUS_STYLE: Record<MessageTemplate["status"], string> = {
  approved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  rejected: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

// WhatsApp message templates and Meta's approval status
export function TemplateList() {
  const { templates } = useTemplates(); // from the backend (a copy of what Meta has)
  const { syncTemplates, isSyncing, removeTemplate } = useTemplateActions();
  const { inboxes } = useInboxes();
  const [isAdding, setIsAdding] = useState(false);
  const [toDelete, setToDelete] = useState<MessageTemplate | null>(null);

  // Ask Meta for every connected WhatsApp inbox's templates and their review status
  const connectedWhatsapp = inboxes.filter((i) => i.channel === "whatsapp" && i.connectionStatus === "connected");
  const checkStatus = () => syncTemplates(connectedWhatsapp.map((i) => i.id));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button variant="secondary" icon="sync" className="ml-auto" onClick={checkStatus} disabled={isSyncing || connectedWhatsapp.length === 0}>
          {isSyncing ? "Checking…" : "Check status with Meta"}
        </Button>
        <Button icon="add" onClick={() => setIsAdding(true)}>
          New template
        </Button>
      </div>

      {templates.length === 0 ? (
        <EmptyList icon="description" title="No templates yet" text="Create a template to message customers on WhatsApp after the 24-hour window." />
      ) : (
        <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
          {templates.map((t) => (
            <li key={t.id} className="flex items-start gap-3 p-3">
              <div className="flex-1 min-w-0 space-y-1">
                <p className="flex items-center gap-2">
                  <span className="font-mono text-[12.5px] font-semibold text-theme-text-primary">{t.name}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10.5px] font-semibold capitalize ${STATUS_STYLE[t.status]}`}>{t.status}</span>
                  <span className="text-[11px] text-theme-text-muted capitalize">
                    {t.category} · {t.language}
                  </span>
                </p>
                <p className="text-[12px] text-theme-text-secondary">{t.body}</p>
                {t.status === "rejected" && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    Meta rejected it{t.rejectionReason ? ` (${t.rejectionReason.toLowerCase().replace(/_/g, " ")})` : ""}. Write a new one.
                  </p>
                )}
              </div>
              <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(t)} />
            </li>
          ))}
        </ul>
      )}

      {isAdding && <TemplateDialog onClose={() => setIsAdding(false)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        description="Campaigns using it will stop working."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removeTemplate(toDelete.id); // at Meta too
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
