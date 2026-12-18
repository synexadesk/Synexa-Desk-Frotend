"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/common/FormField";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { formatDate } from "@/lib/format";
import { useSaAppActions, useSaApps, useSaBots } from "../hooks/useSuperAdmin";
import { SaHeader, SaLoading } from "./SuperAdminShell";

// Agent Bots and Platform Apps work the same way: a name, an https address, and an API token
// that is shown ONCE (when made or renewed). Only these settings differ:
const KINDS = {
  "agent-bots": {
    title: "Agent Bots",
    description: "Bots for the whole installation. They get inbox messages at their webhook and answer with their token.",
    addLabel: "New agent bot",
    urlField: "outgoing_url",
    fields: [
      { key: "name", label: "Name", placeholder: "Order status bot" },
      { key: "description", label: "Description", placeholder: "What the bot does (optional)" },
      { key: "outgoing_url", label: "Webhook URL", placeholder: "https://bot.example.com/omnidesk" },
    ],
  },
  "platform-apps": {
    title: "Platform Apps",
    description: "Outside systems that manage OmniDesk (accounts, users) with their token.",
    addLabel: "New platform app",
    urlField: "webhook_url",
    fields: [
      { key: "name", label: "Name", placeholder: "Billing system" },
      { key: "webhook_url", label: "Webhook URL", placeholder: "https://billing.example.com/omnidesk" },
    ],
  },
} as const;

type Kind = keyof typeof KINDS;

interface Row {
  id: string;
  name: string;
  description?: string | null;
  url: string;
  tokenPrefix: string;
  createdAt: string;
}

export function SaTokenApps({ kind }: { kind: Kind }) {
  const settings = KINDS[kind];
  const bots = useSaBots();
  const apps = useSaApps();
  const { create, newToken, remove } = useSaAppActions(kind);
  const [isAdding, setIsAdding] = useState(false);
  const [shownToken, setShownToken] = useState<{ name: string; token: string } | null>(null);
  const [toDelete, setToDelete] = useState<Row | null>(null);

  const query = kind === "agent-bots" ? bots : apps;
  const rows: Row[] =
    kind === "agent-bots"
      ? (bots.data ?? []).map((b) => ({ id: b.id, name: b.name, description: b.description, url: b.outgoing_url, tokenPrefix: b.token_prefix, createdAt: b.created_at }))
      : (apps.data ?? []).map((a) => ({ id: a.id, name: a.name, url: a.webhook_url, tokenPrefix: a.access_tokens[0]?.token_prefix ?? "—", createdAt: a.created_at }));

  const renew = async (row: Row) => {
    const result = await newToken(row.id).catch(() => null);
    if (result?.token) setShownToken({ name: row.name, token: result.token });
  };

  return (
    <div>
      <SaHeader title={settings.title} description={settings.description} actions={<Button icon="add" onClick={() => setIsAdding(true)}>{settings.addLabel}</Button>} />
      <SaLoading isLoading={query.isLoading} error={query.error} />

      <div className="px-6 pb-6 space-y-3">
        {shownToken && <TokenOnce name={shownToken.name} token={shownToken.token} onDone={() => setShownToken(null)} />}

        <ul className="bg-theme-card border border-theme-border-rim rounded-xl divide-y divide-theme-border-subtle">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-theme-text-primary">{row.name}</p>
                {row.description && <p className="text-[12px] text-theme-text-muted">{row.description}</p>}
                <p className="text-[11.5px] text-theme-text-dim font-mono truncate">{row.url}</p>
              </div>
              <span className="font-mono text-[11.5px] text-theme-text-muted" title="The start of its token">{row.tokenPrefix}••••</span>
              <span className="text-[11.5px] text-theme-text-dim">{formatDate(row.createdAt)}</span>
              <Button size="sm" variant="secondary" icon="key" onClick={() => renew(row)}>New token</Button>
              <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(row)} />
            </li>
          ))}
          {!query.isLoading && rows.length === 0 && <li className="p-6 text-center text-[12px] text-theme-text-dim">None yet.</li>}
        </ul>
      </div>

      <AddDialog
        kind={kind}
        open={isAdding}
        onClose={() => setIsAdding(false)}
        onCreated={(name, token) => setShownToken({ name, token })}
        create={create}
      />
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete ${toDelete?.name}?`}
        description="Its token stops working right away."
        confirmLabel="Delete"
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

// The token, once. After "Done" it can't be seen again (only a new one can be made).
function TokenOnce({ name, token, onDone }: { name: string; token: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 space-y-2">
      <p className="text-[12.5px] font-semibold text-theme-text-primary">Token for {name}: copy it now, it is shown only once.</p>
      <code className="block p-2 rounded-lg bg-theme-card border border-theme-border-rim font-mono text-[12px] text-theme-text-primary break-all">{token}</code>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          icon="content_copy"
          onClick={() => {
            navigator.clipboard?.writeText(token).catch(() => {});
            setCopied(true);
          }}
        >
          {copied ? "Copied!" : "Copy"}
        </Button>
        <Button size="sm" onClick={onDone}>Done</Button>
      </div>
    </div>
  );
}

function AddDialog({
  kind,
  open,
  onClose,
  onCreated,
  create,
}: {
  kind: Kind;
  open: boolean;
  onClose: () => void;
  onCreated: (name: string, token: string) => void;
  create: (body: Record<string, string>) => Promise<{ token?: string }>;
}) {
  const settings = KINDS[kind];
  const [values, setValues] = useState<Record<string, string>>({});
  const urlOk = /^https:\/\//.test(values[settings.urlField] ?? "");
  const isValid = !!values.name?.trim() && urlOk;

  const save = async () => {
    const body = Object.fromEntries(Object.entries(values).filter(([, v]) => v.trim() !== "").map(([k, v]) => [k, v.trim()]));
    const created = await create(body).catch(() => null);
    if (!created?.token) return; // the error is shown by the hook
    onCreated(body.name, created.token);
    setValues({});
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={settings.addLabel}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={!isValid}>Create</Button>
        </>
      }
    >
      <div className="space-y-3">
        {settings.fields.map((f) => (
          <FormField key={f.key} label={f.label} error={f.key === settings.urlField && values[f.key] && !urlOk ? "Must start with https://" : ""}>
            <Input value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} placeholder={f.placeholder} className="h-8 w-full" />
          </FormField>
        ))}
      </div>
    </Dialog>
  );
}
