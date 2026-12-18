"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { Button } from "@/components/ui/button";
import { SettingsCard } from "./SettingsCard";

// Other way to receive email (no IMAP needed): forward your support mailbox to this address.
// The backend made this address when the inbox was added (its channel key).
export function ForwardEmailCard({ inbox }: { inbox: Inbox }) {
  const [copied, setCopied] = useState(false);
  const forwardTo = inbox.channelKey ?? "…";

  return (
    <SettingsCard title="Forward to email" description="Or skip IMAP: forward the emails of your support address to this address and they show up here.">
      <div className="flex items-center gap-2">
        <code className="flex-1 px-3 py-2 rounded-lg bg-theme-cardalt border border-theme-border-rim font-mono text-[12.5px] text-theme-text-primary truncate" aria-label="Forwarding address">
          {forwardTo}
        </code>
        <Button
          variant="secondary"
          size="sm"
          icon="content_copy"
          onClick={() => {
            navigator.clipboard?.writeText(forwardTo).catch(() => {});
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="text-[11px] text-theme-text-muted">Gmail: Settings → Forwarding and POP/IMAP → Add a forwarding address.</p>
    </SettingsCard>
  );
}
