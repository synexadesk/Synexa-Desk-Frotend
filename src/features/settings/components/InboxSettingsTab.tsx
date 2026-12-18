"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";

// Inbox → Settings: name and greeting message (CSAT has its own tab)
export function InboxSettingsTab({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const [name, setName] = useState(inbox.name);
  const [greetingEnabled, setGreetingEnabled] = useState(inbox.greetingEnabled);
  const [greetingMessage, setGreetingMessage] = useState(inbox.greetingMessage);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    const isSaved = await updateInbox(inbox.id, { name: name.trim(), greetingEnabled, greetingMessage }); // false = refused (the reason is shown)
    if (!isSaved) return;
    setSaved(true);
  };

  return (
    <SettingsCard title="Inbox settings">
      <FormField label="Inbox name" error={!name.trim() ? "Inbox name is required" : ""}>
        <Input value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} className="h-8 w-full" />
      </FormField>

      <div className="flex items-start gap-3">
        <Switch checked={greetingEnabled} onCheckedChange={(on) => { setGreetingEnabled(on); setSaved(false); }} label="Greeting message" />
        <div className="flex-1">
          <p className="text-[12.5px] font-medium text-theme-text-primary">Greeting message</p>
          <p className="text-[11.5px] text-theme-text-muted">Sent automatically when a customer starts a new conversation.</p>
          {greetingEnabled && (
            <textarea
              rows={2}
              value={greetingMessage}
              onChange={(e) => { setGreetingMessage(e.target.value); setSaved(false); }}
              aria-label="Greeting text"
              className="mt-2 w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary focus:outline-none resize-y"
            />
          )}
        </div>
      </div>

      <SaveRow onSave={save} saved={saved} disabled={!name.trim()} />
    </SettingsCard>
  );
}
