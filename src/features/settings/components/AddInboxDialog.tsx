"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ChannelType } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { INBOX_CHANNELS, channelInfo } from "../constants";
import { RadioChoice } from "./RadioChoice";

// Email inboxes: sign in with Google / Microsoft, or any mailbox with IMAP + SMTP
const EMAIL_PROVIDERS = [
  { id: "google", title: "Gmail / Google Workspace", text: "Sign in with Google. No passwords to copy." },
  { id: "microsoft", title: "Outlook / Microsoft 365", text: "Sign in with Microsoft." },
  { id: "other", title: "Other provider", text: "Any mailbox: set IMAP and SMTP in Configuration." },
] as const;

// "Add inbox": step 1 pick a channel, step 2 fill in its details
export function AddInboxDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { createInbox } = useInboxActions();
  const [channel, setChannel] = useState<ChannelType | null>(null);
  const [name, setName] = useState("");
  const [config, setConfig] = useState<Record<string, string>>({});
  const [provider, setProvider] = useState<(typeof EMAIL_PROVIDERS)[number]["id"]>("google");
  const [showErrors, setShowErrors] = useState(false);

  const close = () => {
    setChannel(null);
    setName("");
    setConfig({});
    setShowErrors(false);
    onClose();
  };

  const info = channel ? channelInfo(channel) : null;
  const missing = info ? [!name.trim() && "name", ...info.fields.filter((f) => !config[f.key]?.trim()).map((f) => f.key)].filter(Boolean) : [];

  const create = async () => {
    if (!channel || missing.length) return setShowErrors(true);
    const created = await createInbox({ name: name.trim(), channel, config: channel === "email" ? { ...config, provider } : config }).catch(() => null);
    if (!created) return; // the error is shown by the hook
    close();
    router.push(`/settings/inboxes/${created.id}`); // next: Configuration → Connect
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      size="lg"
      title={channel ? `Add ${info!.label} inbox` : "Add inbox"}
      description={channel ? info!.description : "Choose the channel your customers will write from."}
      footer={
        channel ? (
          <div className="flex gap-2">
            <Button variant="ghost" icon="arrow_back" onClick={() => setChannel(null)}>
              Back
            </Button>
            <Button className="ml-auto" onClick={create}>
              Create inbox
            </Button>
          </div>
        ) : undefined
      }
    >
      {!channel ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {INBOX_CHANNELS.map((c) => (
            <button
              key={c.channel}
              type="button"
              onClick={() => setChannel(c.channel)}
              className="flex flex-col items-start gap-2 p-3 rounded-xl border border-theme-border-rim bg-theme-card hover:bg-theme-subtle text-left cursor-pointer"
            >
              <ChannelIcon channel={c.channel} className="w-8 h-8" />
              <span className="text-[12.5px] font-semibold text-theme-text-primary">{c.label}</span>
              <span className="text-[11px] text-theme-text-muted">{c.description}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <FormField label="Inbox name" error={showErrors && !name.trim() ? "Inbox name is required" : ""}>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={`e.g. ${info!.label} support`} className="h-8 w-full" />
          </FormField>
          {channel === "email" && <RadioChoice label="Email provider" options={EMAIL_PROVIDERS} value={provider} onChange={setProvider} />}
          {info!.fields.map((field) => (
            <FormField key={field.key} label={field.label} error={showErrors && !config[field.key]?.trim() ? `${field.label} is required` : ""}>
              <Input value={config[field.key] ?? ""} onChange={(e) => setConfig({ ...config, [field.key]: e.target.value })} placeholder={field.placeholder} className="h-8 w-full" />
            </FormField>
          ))}
        </div>
      )}
    </Dialog>
  );
}
