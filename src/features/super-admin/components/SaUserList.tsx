"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { SearchInput } from "@/components/common/SearchInput";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { useSaUserActions, useSaUsers } from "../hooks/useSuperAdmin";
import { SaHeader, SaLoading } from "./SuperAdminShell";

// Super Admin → Users: everyone who can log in, in any store
export function SaUserList() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const { data, isLoading, error } = useSaUsers(search.trim(), page);
  const pages = data ? Math.max(1, Math.ceil(data.meta.total / data.meta.per_page)) : 1;

  return (
    <div>
      <SaHeader title="Users" description="Everyone who can log in. Open one to see their stores or log in as them." actions={<Button icon="person_add" onClick={() => setIsAdding(true)}>New user</Button>} />
      <div className="px-6 pb-3">
        <SearchInput
          value={search}
          onChange={(text) => {
            setSearch(text);
            setPage(1);
          }}
          placeholder="Search by name or email..."
        />
      </div>
      <SaLoading isLoading={isLoading} error={error} />

      {data && (
        <div className="px-6 pb-6 space-y-2">
          <div className="bg-theme-card border border-theme-border-rim rounded-xl overflow-hidden">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[10.5px] uppercase tracking-wider text-theme-text-dim border-b border-theme-border-subtle">
                  <th className="px-3 py-2 font-semibold">Name</th>
                  <th className="px-3 py-2 font-semibold">Email</th>
                  <th className="px-3 py-2 font-semibold">Type</th>
                  <th className="px-3 py-2 font-semibold">Last login</th>
                  <th className="px-3 py-2 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border-subtle">
                {data.data.map((u) => (
                  <tr key={u.id} className="hover:bg-theme-subtle">
                    <td className="px-3 py-2">
                      <Link href={`/super-admin/users/${u.id}`} className="font-semibold text-theme-text-primary hover:underline">{u.name}</Link>
                    </td>
                    <td className="px-3 py-2 text-theme-text-secondary">{u.email}</td>
                    <td className="px-3 py-2">
                      {u.is_super_admin ? (
                        <span className="px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-[10.5px] font-semibold text-violet-700 dark:text-violet-300">Super admin</span>
                      ) : (
                        <span className="text-theme-text-muted">User</span>
                      )}
                      {!u.has_password && <span className="ml-1.5 text-[10.5px] text-amber-600 dark:text-amber-400">invite pending</span>}
                    </td>
                    <td className="px-3 py-2 text-theme-text-muted">{u.last_sign_in_at ? formatRelativeTime(u.last_sign_in_at) : "never"}</td>
                    <td className="px-3 py-2 text-theme-text-muted">{formatDate(u.created_at)}</td>
                  </tr>
                ))}
                {data.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-theme-text-dim">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-end gap-2 text-[12px] text-theme-text-muted">
            {data.meta.total} users · page {page} of {pages}
            <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}

      <NewUserDialog open={isAdding} onClose={() => setIsAdding(false)} />
    </div>
  );
}

function NewUserDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { createUser } = useSaUserActions();
  const [form, setForm] = useState({ name: "", email: "", password: "", is_super_admin: false });
  const isValid = form.name.trim() && /\S+@\S+\.\S+/.test(form.email) && (form.password === "" || form.password.length >= 8);

  const create = async () => {
    const user = await createUser({ ...form, name: form.name.trim(), email: form.email.trim(), password: form.password || undefined }).catch(() => null);
    if (!user) return; // the error is shown by the hook
    setForm({ name: "", email: "", password: "", is_super_admin: false });
    onClose();
    router.push(`/super-admin/users/${user.id}`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New user"
      description="A login. Add them to a store from Accounts."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={create} disabled={!isValid}>Create user</Button>
        </>
      }
    >
      <div className="space-y-3">
        <FormField label="Name">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-8 w-full" />
        </FormField>
        <FormField label="Email">
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-8 w-full" />
        </FormField>
        <FormField label="Password (optional, at least 8 characters)" error={form.password && form.password.length < 8 ? "At least 8 characters" : ""}>
          <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="h-8 w-full" />
        </FormField>
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] text-theme-text-primary">Super admin</span>
          <Switch checked={form.is_super_admin} onCheckedChange={(v) => setForm({ ...form, is_super_admin: v })} label="Super admin" />
        </div>
      </div>
    </Dialog>
  );
}
