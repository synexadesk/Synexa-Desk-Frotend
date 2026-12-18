"use client";

import Link from "next/link";
import type { Inbox } from "@/types";
import { Select } from "@/components/ui/select";
import { useInboxActions } from "../hooks/useInboxes";
import { useCaptainAssistants } from "@/features/captain/hooks/useCaptain";
import { SettingsCard } from "./SettingsCard";

// Inbox → Bot: which Captain assistant answers this inbox first (one per inbox)
export function InboxBotTab({ inbox }: { inbox: Inbox }) {
  const { updateInbox } = useInboxActions();
  const { assistants } = useCaptainAssistants();

  const change = (assistantId: string) => {
    void updateInbox(inbox.id, { assistantId: assistantId || null });
  };

  return (
    <SettingsCard title="Captain assistant" description="The AI assistant answers customers in this inbox first and hands off to your agents when needed.">
      <Select value={inbox.assistantId ?? ""} onChange={(e) => change(e.target.value)} className="h-8 w-72" aria-label="Captain assistant">
        <option value="">None — only human agents reply</option>
        {assistants.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </Select>
      <p className="text-[11.5px] text-theme-text-muted">
        Saved right away. You can also manage this in{" "}
        <Link href="/captain/inboxes" className="underline text-theme-text-primary">
          Captain → Inboxes
        </Link>
        .
      </p>
    </SettingsCard>
  );
}
