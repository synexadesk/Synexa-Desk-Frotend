"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";
import { RadioChoice } from "./RadioChoice";

const DEFAULT_CSAT: NonNullable<Inbox["csat"]> = { displayType: "emoji", message: "How would you rate your experience with us?" };
const DISPLAY_TYPES = [
  { id: "emoji", title: "Emoji 😞 🙁 😐 🙂 😀", text: "Five faces, from very unhappy to very happy." },
  { id: "star", title: "Stars ★★★★★", text: "One to five stars." },
] as const;

// Inbox → CSAT: the satisfaction survey sent when a ticket is solved
export function InboxCsatTab({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const [enabled, setEnabled] = useState(inbox.csatEnabled);
  const [csat, setCsat] = useState(inbox.csat ?? DEFAULT_CSAT);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<typeof csat>) => {
    setCsat({ ...csat, ...changes });
    setSaved(false);
  };

  return (
    <SettingsCard title="Customer satisfaction (CSAT)" description="Ask customers to rate their experience when their ticket is solved. Results show in Reports → CSAT.">
      <label className="flex items-center gap-2 cursor-pointer">
        <Switch checked={enabled} onCheckedChange={(on) => { setEnabled(on); setSaved(false); }} label="Enable CSAT survey" />
        <span className="text-[12.5px] text-theme-text-primary">Enable CSAT survey</span>
      </label>
      {enabled && (
        <>
          <RadioChoice label="Rating style" options={DISPLAY_TYPES} value={csat.displayType} onChange={(displayType) => change({ displayType })} />
          <FormField label="Survey message">
            <Input value={csat.message} onChange={(e) => change({ message: e.target.value })} className="h-8 w-full" />
          </FormField>
          <div className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-center space-y-1" aria-label="Survey preview">
            <p className="text-[12px] text-theme-text-primary">{csat.message || "…"}</p>
            <p className="text-[20px] tracking-widest">{csat.displayType === "emoji" ? "😞 🙁 😐 🙂 😀" : "★★★★★"}</p>
          </div>
        </>
      )}
      <SaveRow
        saved={saved}
        disabled={enabled && !csat.message.trim()}
        onSave={async () => {
          const isSaved = await updateInbox(inbox.id, { csatEnabled: enabled, csat }); // false = refused (the reason is shown)
          if (!isSaved) return;
          setSaved(true);
        }}
      />
    </SettingsCard>
  );
}
