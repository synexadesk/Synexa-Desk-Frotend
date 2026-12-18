"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { ACCOUNT_FEATURES, useSaAccount, useSaAccountActions, type SaAccount } from "../hooks/useSuperAdmin";
import { SaCard, SaHeader, SaLoading, StatusBadge } from "./SuperAdminShell";

// Super Admin → Accounts → one store: details, plan, status, features, people
export function SaAccountDetail({ accountId }: { accountId: string }) {
  const { data: account, isLoading, error } = useSaAccount(accountId);
  const { updateAccount, addAccountUser, removeAccountUser } = useSaAccountActions();
  const [name, setName] = useState("");
  const [person, setPerson] = useState({ email: "", name: "", role: "agent" as "administrator" | "agent" });
  const [confirm, setConfirm] = useState<"delete" | null>(null);
  const [newStatus, setNewStatus] = useState<"suspended" | "active" | null>(null); // asks for a reason first
  const [reason, setReason] = useState("");

  useEffect(() => setName(account?.name ?? ""), [account?.name]);

  if (!account) return <SaLoading isLoading={isLoading} error={error} />;

  const toggleFeature = (id: string) =>
    updateAccount(account.id, { features: account.features.includes(id) ? account.features.filter((f) => f !== id) : [...account.features, id] });

  const addPerson = async () => {
    const ok = await addAccountUser({ id: account.id, person: { email: person.email.trim(), name: person.name.trim() || undefined, role: person.role } }).then(
      () => true,
      () => false
    );
    if (ok) setPerson({ email: "", name: "", role: "agent" });
  };

  return (
    <div>
      <SaHeader
        title={account.name}
        description={`Account #${account.account_number} · ${account.slug} · created ${formatDate(account.created_at)}`}
        actions={
          <>
            <StatusBadge status={account.status} />
            <Link href="/super-admin/accounts" className="text-[12px] underline text-theme-text-muted">All accounts</Link>
          </>
        }
      />

      <div className="px-6 pb-6 grid lg:grid-cols-2 gap-4">
        <SaCard title="Account">
          <FormField label="Name">
            <div className="flex gap-2">
              <Input value={name} onChange={(e) => setName(e.target.value)} className="h-8 flex-1" />
              <Button variant="secondary" disabled={!name.trim() || name === account.name} onClick={() => updateAccount(account.id, { name: name.trim() })}>Save</Button>
            </div>
          </FormField>
          <FormField label="Plan">
            <Select value={account.plan} onChange={(e) => updateAccount(account.id, { plan: e.target.value as SaAccount["plan"] })} className="h-8 w-full">
              <option value="shopify">Shopify</option>
              <option value="shopify_plus">Shopify Plus</option>
            </Select>
          </FormField>
          <div className="grid grid-cols-3 gap-2 text-center">
            {Object.entries(account.counts).map(([label, value]) => (
              <div key={label} className="p-2 rounded-lg bg-theme-cardalt border border-theme-border-subtle">
                <span className="block text-[10px] uppercase text-theme-text-dim">{label}</span>
                <span className="font-mono font-bold text-theme-text-primary">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            {account.status === "active" ? (
              <Button variant="secondary" icon="pause_circle" onClick={() => setNewStatus("suspended")}>Suspend</Button>
            ) : (
              <Button variant="secondary" icon="play_circle" onClick={() => setNewStatus("active")}>Make active</Button>
            )}
            {account.status !== "deletion_requested" && (
              <Button variant="danger-outline" icon="delete" onClick={() => setConfirm("delete")}>Delete account</Button>
            )}
          </div>
        </SaCard>

        <SaCard title="Features">
          <p className="text-[12px] text-theme-text-muted">What this store can use.</p>
          {ACCOUNT_FEATURES.map((f) => (
            <div key={f.id} className="flex items-center justify-between">
              <span className="text-[12.5px] text-theme-text-primary">{f.label}</span>
              <Switch checked={account.features.includes(f.id)} onCheckedChange={() => toggleFeature(f.id)} label={f.label} />
            </div>
          ))}
        </SaCard>

        <div className="lg:col-span-2">
          <SaCard title="Status history">
            <ul className="divide-y divide-theme-border-subtle">
              {account.status_history.map((h) => (
                <li key={h.id} className="py-2 text-[12.5px]">
                  <div className="flex items-center gap-2">
                    {h.from_status && <StatusBadge status={h.from_status} />}
                    <span className="material-symbols-outlined text-[14px] text-theme-text-dim">arrow_forward</span>
                    <StatusBadge status={h.to_status} />
                    <span className="ml-auto text-[11.5px] text-theme-text-muted">
                      {h.by ?? "Someone"} · {formatRelativeTime(h.created_at)}
                    </span>
                  </div>
                  {h.reason && <p className="mt-1 text-[12px] text-theme-text-secondary">{h.reason}</p>}
                </li>
              ))}
              {account.status_history.length === 0 && <li className="py-3 text-[12px] text-theme-text-dim">The status has not changed yet.</li>}
            </ul>
          </SaCard>
        </div>

        <div className="lg:col-span-2">
          <SaCard title={`People (${account.members.length})`}>
            <ul className="divide-y divide-theme-border-subtle">
              {account.members.map((m) => (
                <li key={m.id} className="flex items-center gap-2 py-2 text-[12.5px]">
                  <Link href={`/super-admin/users/${m.users.id}`} className="font-semibold text-theme-text-primary hover:underline">{m.users.name}</Link>
                  <span className="text-theme-text-muted">{m.users.email}</span>
                  <span className="ml-auto capitalize text-theme-text-secondary">{m.role}</span>
                  <Button size="icon" variant="ghost" icon="person_remove" title="Remove from this account" onClick={() => removeAccountUser(account.id, m.id)} />
                </li>
              ))}
              {account.members.length === 0 && <li className="py-3 text-[12px] text-theme-text-dim">Nobody yet.</li>}
            </ul>
            <div className="grid sm:grid-cols-[1fr_1fr_140px_auto] gap-2 pt-2 border-t border-theme-border-subtle">
              <Input value={person.email} onChange={(e) => setPerson({ ...person, email: e.target.value })} placeholder="Email" className="h-8" />
              <Input value={person.name} onChange={(e) => setPerson({ ...person, name: e.target.value })} placeholder="Name (if they have no login yet)" className="h-8" />
              <Select value={person.role} onChange={(e) => setPerson({ ...person, role: e.target.value as "administrator" | "agent" })} className="h-8">
                <option value="agent">Agent</option>
                <option value="administrator">Administrator</option>
              </Select>
              <Button icon="person_add" disabled={!/\S+@\S+\.\S+/.test(person.email)} onClick={addPerson}>Add</Button>
            </div>
          </SaCard>
        </div>
      </div>

      <Dialog
        open={newStatus !== null}
        onClose={() => setNewStatus(null)}
        title={newStatus === "suspended" ? `Suspend ${account.name}?` : `Make ${account.name} active?`}
        description={newStatus === "suspended" ? "People of this store can not use it until it is active again." : undefined}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setNewStatus(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (newStatus) updateAccount(account.id, { status: newStatus, reason: reason.trim() || undefined });
                setNewStatus(null);
                setReason("");
              }}
            >
              {newStatus === "suspended" ? "Suspend" : "Make active"}
            </Button>
          </div>
        }
      >
        <FormField label="Reason (saved in the status history)">
          <Input value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Payment overdue" className="h-8 w-full" />
        </FormField>
      </Dialog>

      <ConfirmDialog
        open={confirm === "delete"}
        title={`Delete ${account.name}?`}
        description="The account is marked for deletion and stops working. Its data stays until it is really removed."
        confirmLabel="Delete account"
        destructive
        onConfirm={() => {
          updateAccount(account.id, { status: "deletion_requested" });
          setConfirm(null);
        }}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
