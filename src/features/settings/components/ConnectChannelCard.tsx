"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { channelInfo } from "../constants";
import { SettingsCard } from "./SettingsCard";

const STATUS = {
  connected: { text: "Connected", className: "text-emerald-600 dark:text-emerald-400" },
  error: { text: "Not connected: there was a problem", className: "text-rose-600 dark:text-rose-400" },
  disconnected: { text: "Disconnected", className: "text-theme-text-muted" },
  pending: { text: "Not connected yet", className: "text-amber-600 dark:text-amber-400" },
};

// Configuration → Connect: the provider's keys. The backend checks them with the provider and saves them encrypted.
// Saved keys are never shown again: to change them, type new ones and connect again.
export function ConnectChannelCard({ inbox }: { inbox: Inbox }) {
  const { connectInbox, disconnectInbox, isConnecting } = useInboxActions();
  const info = channelInfo(inbox.channel);
  const [values, setValues] = useState<Record<string, string>>({});
  const [webhookUrl, setWebhookUrl] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [shownOnce, setShownOnce] = useState<Record<string, string> | null>(null); // e.g. the API channel's key
  const status = STATUS[inbox.connectionStatus ?? "pending"];

  const missing = (info.credentials ?? []).some((f) => !f.optional && !values[f.key]?.trim());

  const connect = async () => {
    const result = await connectInbox({ id: inbox.id, credentials: values }).catch(() => null); // errors are shown by the hook
    if (!result) return;
    setValues({});
    setWebhookUrl(result.webhook_url);
    setWarning(result.warning);
    setShownOnce(result.shown_once);
  };

  return (
    <SettingsCard title="Connect" description={`Your ${info.label} keys. They are checked with ${info.label} and saved encrypted.`}>
      <p className={`text-[12px] font-semibold ${status.className}`}>
        ● {status.text}
        {inbox.connectionStatus === "connected" && inbox.channelKey && <span className="font-normal text-theme-text-muted"> · {inbox.channelKey}</span>}
      </p>
      {inbox.lastError && <p className="text-[11.5px] text-rose-600 dark:text-rose-400">{inbox.lastError}</p>}

      {info.credentials?.map((field) => (
        <FormField key={field.key} label={field.label + (field.optional ? " (optional)" : "")}>
          <Input
            type={field.secret ? "password" : "text"}
            value={values[field.key] ?? ""}
            onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
            placeholder={field.placeholder}
            autoComplete="off"
            className="h-8 w-full"
          />
        </FormField>
      ))}

      <div className="flex items-center gap-2">
        <Button icon="link" disabled={missing || isConnecting} onClick={connect}>
          {isConnecting ? "Checking…" : inbox.connectionStatus === "connected" ? "Connect again" : "Connect"}
        </Button>
        {inbox.connectionStatus === "connected" && (
          <Button variant="secondary" icon="link_off" onClick={() => disconnectInbox(inbox.id)}>
            Disconnect
          </Button>
        )}
      </div>

      {webhookUrl && (
        <div className="p-2.5 rounded-lg bg-theme-cardalt border border-theme-border-subtle space-y-1">
          <p className="text-[11.5px] text-theme-text-muted">Webhook URL (paste it in {info.label}'s settings if it asks for one):</p>
          <code className="block font-mono text-[12px] text-theme-text-primary break-all">{webhookUrl}</code>
        </div>
      )}
      {shownOnce &&
        Object.entries(shownOnce).map(([key, value]) => (
          <div key={key} className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-1">
            <p className="text-[11.5px] text-theme-text-primary font-semibold">
              {key === "api_key" ? "API key" : key} — copy it now, it is not shown again:
            </p>
            <code className="block font-mono text-[12px] text-theme-text-primary break-all">{value}</code>
            <p className="text-[11px] text-theme-text-muted">
              Send it as the <code>x-api-key</code> header. Replies to your webhook are signed with it (<code>x-omnidesk-signature</code>).
            </p>
          </div>
        ))}
      {warning && <p className="text-[11.5px] text-amber-600 dark:text-amber-400">{warning}</p>}
    </SettingsCard>
  );
}
