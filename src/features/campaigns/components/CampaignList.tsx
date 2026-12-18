"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { useInboxStore } from "@/stores/inbox-store";
import { useSettingsStore } from "@/features/settings/hooks/useSettingsStore";
import { useNow } from "@/features/tickets/hooks/useNow";
import { useCampaignStore, type Campaign, type CampaignType } from "../hooks/useCampaignStore";
import { CampaignDialog } from "./CampaignDialog";

const when = (iso?: string) => (iso ? new Date(iso).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");

// Campaigns of one type: Live chat (on/off), SMS and WhatsApp (scheduled → sent)
export function CampaignList({ type }: { type: CampaignType }) {
  const { campaigns, save, remove } = useCampaignStore();
  const inboxes = useInboxStore((s) => s.inboxes);
  const { agents, templates } = useSettingsStore();
  const now = useNow();
  const [editing, setEditing] = useState<Campaign | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Campaign | null>(null);
  const list = campaigns.filter((c) => c.type === type);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="add" onClick={() => setEditing("new")}>
          New campaign
        </Button>
      </div>

      {list.length === 0 ? (
        <EmptyState icon="campaign" title="No campaigns yet" message="Create one to reach customers before they write to you." className="rounded-xl border border-dashed border-theme-border-rim" />
      ) : (
        <ul className="space-y-2">
          {list.map((c) => {
            const isPast = !!(now && c.scheduledAt && new Date(c.scheduledAt) <= now);
            const template = templates.find((t) => t.id === c.templateId);
            return (
              <li key={c.id} className="p-3 rounded-xl bg-theme-card border border-theme-border-rim flex items-start gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-theme-text-primary">
                    {c.title}
                    {type !== "live_chat" && now && (
                      <span className={`px-1.5 py-0.5 rounded text-[10.5px] font-semibold ${isPast ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-sky-500/15 text-sky-700 dark:text-sky-300"}`}>{isPast ? "Sent" : "Scheduled"}</span>
                    )}
                  </p>
                  <p className="text-[12px] text-theme-text-secondary">{type === "whatsapp" ? `Template ${template?.name ?? "(deleted)"}: ${c.variables?.join(", ")}` : c.message}</p>
                  <p className="text-[11px] text-theme-text-muted">
                    {inboxes.find((i) => i.id === c.inboxId)?.name}
                    {type === "live_chat"
                      ? ` · from ${agents.find((a) => a.id === c.senderId)?.name ?? "—"} · ${c.pageContains ? `pages with ${c.pageContains}` : "every page"} · after ${c.delaySeconds}s${c.businessHoursOnly ? " · business hours only" : ""}`
                      : ` · labels: ${c.audienceLabels?.join(", ")} · ${isPast ? "sent" : "sends"} ${now ? when(c.scheduledAt) : ""}`}
                  </p>
                </div>
                {type === "live_chat" && <Switch checked={!!c.enabled} onCheckedChange={(on) => save({ ...c, enabled: on })} label={`Toggle ${c.title}`} />}
                {!isPast && <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(c)} />}
                <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(c)} />
              </li>
            );
          })}
        </ul>
      )}

      {editing && <CampaignDialog key={editing === "new" ? "new" : editing.id} type={type} campaign={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.title}"?`}
        description="It won't be shown or sent anymore."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) remove(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
