"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { SearchInput } from "@/components/common/SearchInput";
import { formatDate } from "@/lib/format";
import { useSaAccountActions, useSaAccounts, type SaAccount } from "../hooks/useSuperAdmin";
import { SaHeader, SaLoading, StatusBadge } from "./SuperAdminShell";

// Super Admin → Accounts: every store in the installation
export function SaAccountList() {
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const { data: accounts, isLoading, error } = useSaAccounts(search.trim());

  return (
    <div>
      <SaHeader
        title="Accounts"
        description="Every store. Open one to change its plan, features or people."
        actions={<Button icon="add" onClick={() => setIsAdding(true)}>New account</Button>}
      />
      <div className="px-6 pb-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search accounts..." />
      </div>
      <SaLoading isLoading={isLoading} error={error} />

      {accounts && (
        <div className="px-6 pb-6">
          <div className="bg-theme-card border border-theme-border-rim rounded-xl overflow-hidden">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[10.5px] uppercase tracking-wider text-theme-text-dim border-b border-theme-border-subtle">
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">Account</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 font-semibold">Plan</th>
                  <th className="px-3 py-2 font-semibold text-right">People</th>
                  <th className="px-3 py-2 font-semibold text-right">Inboxes</th>
                  <th className="px-3 py-2 font-semibold text-right">Tickets</th>
                  <th className="px-3 py-2 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border-subtle">
                {accounts.map((a) => (
                  <tr key={a.id} className="hover:bg-theme-subtle">
                    <td className="px-3 py-2 font-mono text-theme-text-muted">{a.account_number}</td>
                    <td className="px-3 py-2">
                      <Link href={`/super-admin/accounts/${a.id}`} className="font-semibold text-theme-text-primary hover:underline">
                        {a.name}
                      </Link>
                      <span className="block text-[11px] text-theme-text-dim font-mono">{a.slug}</span>
                    </td>
                    <td className="px-3 py-2"><StatusBadge status={a.status} /></td>
                    <td className="px-3 py-2 text-theme-text-secondary">{a.plan === "shopify_plus" ? "Shopify Plus" : "Shopify"}</td>
                    <td className="px-3 py-2 text-right font-mono">{a.members}</td>
                    <td className="px-3 py-2 text-right font-mono">{a.inboxes}</td>
                    <td className="px-3 py-2 text-right font-mono">{a.tickets}</td>
                    <td className="px-3 py-2 text-theme-text-muted">{formatDate(a.created_at)}</td>
                  </tr>
                ))}
                {accounts.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-theme-text-dim">No accounts found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <NewAccountDialog open={isAdding} onClose={() => setIsAdding(false)} />
    </div>
  );
}

function NewAccountDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { createAccount } = useSaAccountActions();
  const [name, setName] = useState("");
  const [plan, setPlan] = useState<SaAccount["plan"]>("shopify");

  const create = async () => {
    const account = await createAccount({ name: name.trim(), plan }).catch(() => null); // errors are shown by the hook
    if (!account) return;
    setName("");
    onClose();
    router.push(`/super-admin/accounts/${account.id}`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New account"
      description="A new store. Add its people on the next page."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={create} disabled={!name.trim()}>Create account</Button>
        </>
      }
    >
      <div className="space-y-3">
        <FormField label="Store name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="ABC Fashion" className="h-8 w-full" />
        </FormField>
        <FormField label="Plan">
          <Select value={plan} onChange={(e) => setPlan(e.target.value as SaAccount["plan"])} className="h-8 w-full">
            <option value="shopify">Shopify</option>
            <option value="shopify_plus">Shopify Plus</option>
          </Select>
        </FormField>
      </div>
    </Dialog>
  );
}
