"use client";

import { useState } from "react";
import Link from "next/link";
import type { Inbox } from "@/types";
import { Button } from "@/components/ui/button";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { MoreMenu } from "@/components/common/MoreMenu";
import { useInboxActions, useInboxes } from "../hooks/useInboxes";
import { useCaptainAssistants } from "@/features/captain/hooks/useCaptain";
import { channelInfo } from "../constants";
import { AddInboxDialog } from "./AddInboxDialog";
import { EmptyList } from "./EmptyList";

// Inboxes: every channel customers can write to. Click one to open its settings.
export function InboxList() {
  const { inboxes } = useInboxes(); // from the backend
  const { deleteInbox } = useInboxActions();
  const { assistants } = useCaptainAssistants();
  const [isAdding, setIsAdding] = useState(false);
  const [toDelete, setToDelete] = useState<Inbox | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="add" onClick={() => setIsAdding(true)}>
          Add inbox
        </Button>
      </div>

      {inboxes.length === 0 ? (
        <EmptyList icon="inbox" title="No inboxes yet" text="Add an inbox to start receiving messages from WhatsApp, Instagram, your website and more." />
      ) : (
        <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
          {inboxes.map((inbox) => {
            const assistant = assistants.find((a) => a.id === inbox.assistantId);
            return (
              <li key={inbox.id} className="flex items-center gap-3 p-3">
                <ChannelIcon channel={inbox.channel} className="w-8 h-8" />
                <div className="flex-1 min-w-0">
                  <Link href={`/settings/inboxes/${inbox.id}`} className="text-[13px] font-semibold text-theme-text-primary hover:underline">
                    {inbox.name}
                  </Link>
                  <p className="text-[11.5px] text-theme-text-muted">{channelInfo(inbox.channel).label}</p>
                </div>
                {assistant && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-semibold">
                    <span className="material-symbols-outlined text-[13px]">smart_toy</span>
                    {assistant.name}
                  </span>
                )}
                <Link href={`/settings/inboxes/${inbox.id}`} className="h-7 px-2.5 flex items-center rounded-lg border border-theme-border-rim text-[11.5px] font-semibold text-theme-text-primary hover:bg-theme-subtle">
                  Settings
                </Link>
                <MoreMenu items={[{ label: "Delete inbox", icon: "delete", danger: true, onClick: () => setToDelete(inbox) }]} />
              </li>
            );
          })}
        </ul>
      )}

      <AddInboxDialog open={isAdding} onClose={() => setIsAdding(false)} />
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        description="Customers can no longer reach you through this inbox. Existing tickets are kept."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) {
            deleteInbox(toDelete.id);
          }
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
