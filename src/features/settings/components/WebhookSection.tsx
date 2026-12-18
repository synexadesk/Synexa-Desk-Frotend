"use client";

import { useState } from "react";
import type { Webhook } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { formatRelativeTime } from "@/lib/format";
import { useIntegrationActions, useWebhooks } from "../hooks/useIntegrations";
import { SettingsCard } from "./SettingsCard";

const EVENTS = [
  { id: "ticket_created", label: "Ticket created" },
  { id: "ticket_updated", label: "Ticket updated" },
  { id: "ticket_solved", label: "Ticket solved" },
  { id: "message_created", label: "Message created (customer messages, replies and notes)" },
  { id: "contact_created", label: "Contact created" },
];

// Webhooks: OmniDesk sends events to your URL, signed with the webhook's secret
export function WebhookSection() {
  const { webhooks, isLoading } = useWebhooks();
  const { deleteWebhook, testWebhook, testingId } = useIntegrationActions();
  const [editing, setEditing] = useState<Webhook | "new" | null>(null);

  return (
    <SettingsCard
      title="Webhooks"
      description="Send ticket, message and contact events to your own server (e.g. to update your CRM). Each call is signed: x-omnidesk-signature = sha256=HMAC-SHA256(secret, body)."
    >
      <ul className="divide-y divide-theme-border-subtle">
        {webhooks.map((hook) => (
          <li key={hook.id} className="flex items-start gap-3 py-2">
            <span className="material-symbols-outlined text-[18px] text-theme-text-muted mt-0.5">webhook</span>
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-[12.5px] font-mono text-theme-text-primary truncate">{hook.url}</p>
              <p className="text-[11px] text-theme-text-muted">{hook.events.map((e) => EVENTS.find((x) => x.id === e)?.label.split(" (")[0] ?? e).join(", ")}</p>
              {hook.secret && <SecretLine secret={hook.secret} />}
              <p className={`text-[11px] ${!hook.lastResult ? "text-theme-text-dim" : hook.lastResult.startsWith("2") ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {hook.lastResult ? (
                  <>
                    Last call: {hook.lastResult}{hook.lastSentAt && ` · ${formatRelativeTime(hook.lastSentAt)}`}
                  </>
                ) : (
                  "Not called yet"
                )}
              </p>
            </div>
            <Button size="sm" variant="secondary" icon="send" disabled={testingId === hook.id} onClick={() => testWebhook(hook.id)}>
              {testingId === hook.id ? "Sending…" : "Send test"}
            </Button>
            <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(hook)} />
            <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => deleteWebhook(hook.id)} />
          </li>
        ))}
        {!isLoading && webhooks.length === 0 && <li className="py-3 text-[12px] text-theme-text-dim">No webhooks yet.</li>}
      </ul>
      <Button size="sm" variant="secondary" icon="add" onClick={() => setEditing("new")}>
        Add webhook
      </Button>
      {editing && <WebhookDialog key={editing === "new" ? "new" : editing.id} webhook={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </SettingsCard>
  );
}

// The secret, hidden until "Show" (your server needs it to check our signature)
function SecretLine({ secret }: { secret: string }) {
  const [shown, setShown] = useState(false);
  return (
    <p className="text-[11px] text-theme-text-muted flex items-center gap-1.5">
      Secret: <code className="font-mono text-theme-text-primary">{shown ? secret : "whsec_••••••••"}</code>
      <button type="button" onClick={() => setShown(!shown)} className="underline cursor-pointer">
        {shown ? "Hide" : "Show"}
      </button>
      <button type="button" onClick={() => navigator.clipboard?.writeText(secret)} className="underline cursor-pointer">
        Copy
      </button>
    </p>
  );
}

function WebhookDialog({ webhook, onClose }: { webhook?: Webhook; onClose: () => void }) {
  const { saveWebhook, isSaving } = useIntegrationActions();
  const [url, setUrl] = useState(webhook?.url ?? "");
  const [events, setEvents] = useState<string[]>(webhook?.events ?? ["ticket_created"]);
  const [showErrors, setShowErrors] = useState(false);

  const errors = { url: !/^https:\/\/\S+\.\S+/.test(url.trim()) ? "Enter a valid https:// URL" : "", events: events.length === 0 ? "Pick at least one event" : "" };
  const toggle = (id: string) => setEvents(events.includes(id) ? events.filter((e) => e !== id) : [...events, id]);

  const save = async () => {
    if (errors.url || errors.events) return setShowErrors(true);
    if (await saveWebhook({ id: webhook?.id, url: url.trim(), events })) onClose(); // a refused address keeps the dialog open
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={webhook ? "Edit webhook" : "Add webhook"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {webhook ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Webhook URL" error={showErrors ? errors.url : ""}>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/webhook" className="h-8 w-full font-mono" />
        </FormField>
        <div>
          <p className="text-[12px] font-medium text-theme-text-primary mb-1">Events to send</p>
          {EVENTS.map((ev) => (
            <label key={ev.id} className="flex items-center gap-2 py-1 text-[12.5px] text-theme-text-primary cursor-pointer">
              <input type="checkbox" checked={events.includes(ev.id)} onChange={() => toggle(ev.id)} />
              {ev.label}
            </label>
          ))}
          {showErrors && errors.events && <p className="text-[11px] text-rose-500">{errors.events}</p>}
        </div>
      </div>
    </Dialog>
  );
}
