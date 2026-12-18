"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useInboxes } from "@/features/settings/hooks/useInboxes";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { CHANNEL_LABELS } from "@/features/tickets/constants";
import { ConnectInboxDialog } from "./ConnectInboxDialog";
import { MoreMenu } from "@/components/common/MoreMenu";

// Inboxes tab: which inboxes this assistant answers
export function ConnectedInboxes() {
  const { currentAssistantId } = useCaptainAssistants();
  const { inboxes, isLoading } = useInboxes();
  const { detachInbox } = useCaptainActions();
  const [isConnecting, setIsConnecting] = useState(false);
  const [toDisconnect, setToDisconnect] = useState<Inbox | null>(null);

  const connected = inboxes.filter((i) => i.assistantId === currentAssistantId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-semibold text-theme-text-primary">Connected Inboxes</h2>
        <Button icon="add" onClick={() => setIsConnecting(true)}>
          Connect a new inbox
        </Button>
      </div>

      {isLoading ? (
        <p className="py-12 text-center text-[12px] text-theme-text-muted">Loading inboxes...</p>
      ) : connected.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-theme-border-rim">
          <span className="material-symbols-outlined text-[32px] text-theme-text-dim">inbox</span>
          <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">No Connected Inboxes</p>
          <p className="mx-auto max-w-md text-[12px] text-theme-text-muted">
            Connecting an inbox allows the assistant to handle initial questions from your customers before transferring them to you.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {connected.map((inbox) => (
            <li key={inbox.id} className="flex items-center gap-3 p-3 rounded-xl bg-theme-card border border-theme-border-rim">
              <ChannelIcon channel={inbox.channel} className="w-8 h-8" />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-theme-text-primary">{inbox.name}</p>
                <p className="text-[11.5px] text-theme-text-muted">{CHANNEL_LABELS[inbox.channel]}</p>
              </div>
              <MoreMenu items={[{ label: "Disconnect", icon: "link_off", danger: true, onClick: () => setToDisconnect(inbox) }]} />
            </li>
          ))}
        </ul>
      )}

      <ConnectInboxDialog open={isConnecting} onClose={() => setIsConnecting(false)} />
      <ConfirmDialog
        open={!!toDisconnect}
        title="Are you sure to disconnect the inbox?"
        description={`${toDisconnect?.name ?? ""} will stop getting answers from this assistant.`}
        confirmLabel="Yes, disconnect"
        destructive
        onConfirm={() => {
          if (toDisconnect && currentAssistantId) detachInbox(currentAssistantId, toDisconnect.id);
          setToDisconnect(null);
        }}
        onCancel={() => setToDisconnect(null)}
      />
    </div>
  );
}
