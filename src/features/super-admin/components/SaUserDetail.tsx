"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { showSuccess } from "@/stores/toast-store";
import { useAuth } from "@/providers/AuthProvider";
import { useSaUser, useSaUserActions } from "../hooks/useSuperAdmin";
import { SaCard, SaHeader, SaLoading, StatusBadge } from "./SuperAdminShell";

// Super Admin → Users → one person: details, stores, log in as them, log them out, delete
export function SaUserDetail({ userId }: { userId: string }) {
  const router = useRouter();
  const { user: me } = useAuth();
  const { data: user, isLoading, error } = useSaUser(userId);
  const { updateUser, deleteUser, logInAs, revokeSessions, removeAvatar, sendTestEmail, isSendingTestEmail, makeLoginLink } = useSaUserActions();
  const [loginLink, setLoginLink] = useState("");
  const [form, setForm] = useState({ name: "", display_name: "", email: "" });
  const [password, setPassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name, display_name: user.display_name ?? "", email: user.email });
  }, [user]);

  if (!user) return <SaLoading isLoading={isLoading} error={error} />;
  const isMe = me?.id === user.id;

  return (
    <div>
      <SaHeader
        title={user.name}
        description={`${user.email} · created ${formatDate(user.created_at)} · last login ${user.last_sign_in_at ? formatRelativeTime(user.last_sign_in_at) : "never"}`}
        actions={
          <>
            {!isMe && <Button icon="login" onClick={() => logInAs(user.id)}>Log in as {user.name.split(" ")[0]}</Button>}
            <Link href="/super-admin/users" className="text-[12px] underline text-theme-text-muted">All users</Link>
          </>
        }
      />

      <div className="px-6 pb-6 grid lg:grid-cols-2 gap-4">
        <SaCard title="Details">
          <FormField label="Name">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Display name (shown to customers)">
            <Input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Email">
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-8 w-full" />
          </FormField>
          <Button variant="secondary" disabled={!form.name.trim() || !/\S+@\S+\.\S+/.test(form.email)} onClick={() => updateUser(user.id, form)}>
            Save details
          </Button>
        </SaCard>

        <SaCard title="Access">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12.5px] text-theme-text-primary">Super admin</p>
              <p className="text-[11.5px] text-theme-text-muted">Can open this Super Admin console.</p>
            </div>
            <Switch checked={user.is_super_admin} disabled={isMe} onCheckedChange={(v) => updateUser(user.id, { is_super_admin: v })} label="Super admin" />
          </div>
          <FormField label={user.has_password ? "New password" : "Set a password (no password yet: invite pending)"}>
            <div className="flex gap-2">
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className="h-8 flex-1" />
              <Button
                variant="secondary"
                disabled={password.length < 8}
                onClick={() => {
                  updateUser(user.id, { password });
                  setPassword("");
                }}
              >
                Set
              </Button>
            </div>
          </FormField>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[12px] text-theme-text-muted">{user.active_sessions} active session{user.active_sessions === 1 ? "" : "s"}</span>
            <Button size="sm" variant="secondary" icon="logout" disabled={user.active_sessions === 0} onClick={() => revokeSessions(user.id)}>
              Log out everywhere
            </Button>
          </div>
          {!isMe && (
            <Button variant="danger-outline" icon="delete" onClick={() => setConfirmDelete(true)}>Delete user</Button>
          )}
        </SaCard>

        <SaCard title="Tools">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" icon="mail" disabled={isSendingTestEmail} onClick={() => sendTestEmail(user.id)}>
              Send test email
            </Button>
            <Button size="sm" variant="secondary" icon="hide_image" disabled={!user.avatar_url} onClick={() => removeAvatar(user.id)}>
              Remove picture
            </Button>
            {!isMe && (
              <Button size="sm" variant="secondary" icon="link" onClick={async () => setLoginLink((await makeLoginLink(user.id)).url)}>
                Make a login link
              </Button>
            )}
          </div>
          {loginLink && (
            <FormField label="Open this in another browser. It works for 15 minutes, once.">
              <div className="flex gap-2">
                <Input readOnly value={loginLink} onFocus={(e) => e.target.select()} className="h-8 flex-1 font-mono text-[11px]" />
                <Button
                  variant="secondary"
                  onClick={() => navigator.clipboard.writeText(loginLink).then(() => showSuccess("Link copied"), () => {})}
                >
                  Copy
                </Button>
              </div>
            </FormField>
          )}
        </SaCard>

        <div className="lg:col-span-2">
          <SaCard title={`Stores (${user.stores.length})`}>
            <ul className="divide-y divide-theme-border-subtle">
              {user.stores.map((s) => (
                <li key={s.member_id} className="flex items-center gap-2 py-2 text-[12.5px]">
                  <Link href={`/super-admin/accounts/${s.tenant_id}`} className="font-semibold text-theme-text-primary hover:underline">{s.tenant_name}</Link>
                  <StatusBadge status={s.tenant_status} />
                  <span className="ml-auto capitalize text-theme-text-secondary">{s.role}</span>
                </li>
              ))}
              {user.stores.length === 0 && <li className="py-3 text-[12px] text-theme-text-dim">Not in any store. Add them from Accounts.</li>}
            </ul>
          </SaCard>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete ${user.name}?`}
        description="They can't log in any more and are removed from every store."
        confirmLabel="Delete user"
        destructive
        onConfirm={async () => {
          setConfirmDelete(false);
          const ok = await deleteUser(user.id).then(() => true, () => false);
          if (ok) router.push("/super-admin/users");
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
