"use client";

// Super Admin ↔ backend (only for users with is_super_admin). Like Chatwoot's /super_admin.
//   GET  /super-admin/dashboard
//   /super-admin/accounts       list · one · create · change · delete · add/remove people
//   /super-admin/users          list · one · create · change · delete · log in as · log out everywhere
//                               · remove picture · test email · "log in as" link
//   /super-admin/banners        list · create · change · delete (notice shown to everyone)
//   /super-admin/agent-bots     list · create · change · new token · delete
//   /super-admin/platform-apps  list · create · change · new token · delete
//   /super-admin/settings       all pages · save one page
//   /super-admin/monitor/…      instance health · user diagnostics
// These screens are new, so they use the backend's shapes directly (no converting).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import { useAuth } from "@/providers/AuthProvider";
import type { LoginResponse } from "@/features/auth/hooks/useAuthApi";

// ---------- What the backend sends ----------

export const ACCOUNT_FEATURES = [
  { id: "captain", label: "Captain AI" },
  { id: "comments", label: "Comments" },
  { id: "campaigns", label: "Campaigns" },
  { id: "help_center", label: "Help Center" },
  { id: "calls", label: "Calls" },
];

export interface SaAccount {
  id: string;
  account_number: string;
  name: string;
  slug: string;
  status: "active" | "suspended" | "deletion_requested";
  plan: "shopify" | "shopify_plus";
  features: string[];
  created_at: string;
  members: number;
  inboxes: number;
  tickets: number;
}

export interface SaAccountDetail extends Omit<SaAccount, "members" | "inboxes" | "tickets"> {
  support_email: string | null;
  language: string;
  currency: string;
  timezone: string;
  counts: { inboxes: number; tickets: number; contacts: number };
  status_history: { id: string; from_status: string | null; to_status: string; reason: string | null; created_at: string; by: string | null }[];
  members: { id: string; role: "administrator" | "agent"; created_at: string; users: { id: string; name: string; email: string } }[];
}

export interface SaUser {
  id: string;
  name: string;
  display_name: string | null;
  email: string;
  avatar_url: string | null;
  is_super_admin: boolean;
  has_password: boolean;
  last_sign_in_at: string | null;
  created_at: string;
}

export interface SaMembership {
  tenant_id: string;
  tenant_name: string;
  tenant_status: string;
  member_id: string;
  role: string;
}

export interface SaUserDetail extends SaUser {
  stores: SaMembership[];
  active_sessions: number;
}

export interface SaBanner {
  id: string;
  message: string;
  level: "info" | "warning" | "critical";
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export type SaBannerInput = { message: string; level: SaBanner["level"]; active: boolean; starts_at?: string; ends_at?: string };

export type SaAccountChanges = Partial<Pick<SaAccount, "name" | "plan" | "status" | "features">> & { reason?: string };

export interface SaBot {
  id: string;
  name: string;
  description: string | null;
  outgoing_url: string;
  token_prefix: string;
  created_at: string;
  token?: string; // only right after it was made
}

export interface SaApp {
  id: string;
  name: string;
  webhook_url: string;
  created_at: string;
  access_tokens: { token_prefix: string; last_used_at: string | null }[];
  token?: string; // only right after it was made
}

export interface SaSettingField {
  key: string;
  label: string;
  type: "text" | "secret" | "boolean" | "number";
  value: string | number | boolean | null;
  has_value: boolean;
}

export interface SaSettingsPage {
  id: string;
  name: string;
  group: string | null;
  description: string;
  fields: SaSettingField[];
}

export interface SaHealth {
  api: { version: string; node: string; uptime_seconds: number; public_url: string };
  database: { ok: boolean; latency_ms: number; version: string };
  migrations: { name: string; ran_at: string }[];
  realtime: { agents: number; widget_visitors: number };
  webhooks_last_24h: Record<string, number>;
  email_check: string;
  background_jobs: null;
}

export interface SaDiagnostics {
  user: { id: string; name: string; email: string; is_super_admin: boolean; has_password: boolean; last_sign_in_at: string | null };
  stores: SaMembership[];
  sessions: { id: string; device: string | null; ip_address: string | null; created_at: string; last_active_at: string; active: boolean }[];
}

// ---------- Dashboard ----------

export function useSaDashboard() {
  return useQuery({
    queryKey: ["sa", "dashboard"],
    queryFn: () =>
      apiRequest<{ accounts: number; users: number; inboxes: number; tickets: number; tickets_per_day: { day: string; tickets: number }[] }>(
        "/super-admin/dashboard"
      ),
  });
}

// ---------- Accounts ----------

export function useSaAccounts(search: string) {
  return useQuery({
    queryKey: ["sa", "accounts", search],
    queryFn: () => apiRequest<SaAccount[]>(`/super-admin/accounts${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  });
}

export function useSaAccount(id: string) {
  return useQuery({ queryKey: ["sa", "account", id], queryFn: () => apiRequest<SaAccountDetail>(`/super-admin/accounts/${id}`) });
}

export function useSaAccountActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["sa"] });

  const create = useMutation({
    mutationFn: (account: { name: string; plan: SaAccount["plan"] }) => apiRequest<SaAccountDetail>("/super-admin/accounts", { method: "POST", body: account }),
    onSuccess: reload,
    onError: showError,
  });
  const update = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: SaAccountChanges }) =>
      apiRequest(`/super-admin/accounts/${id}`, { method: "PATCH", body: changes }),
    onSuccess: () => {
      showSuccess("Account updated");
      reload();
    },
    onError: showError,
  });
  const addUser = useMutation({
    mutationFn: ({ id, person }: { id: string; person: { email: string; name?: string; role: "administrator" | "agent" } }) =>
      apiRequest(`/super-admin/accounts/${id}/users`, { method: "POST", body: person }),
    onSuccess: reload,
    onError: showError,
  });
  const removeUser = useMutation({
    mutationFn: ({ id, memberId }: { id: string; memberId: string }) => apiRequest(`/super-admin/accounts/${id}/users/${memberId}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    createAccount: create.mutateAsync,
    updateAccount: (id: string, changes: SaAccountChanges) => update.mutate({ id, changes }),
    addAccountUser: addUser.mutateAsync,
    removeAccountUser: (id: string, memberId: string) => removeUser.mutate({ id, memberId }),
  };
}

// ---------- Users ----------

export function useSaUsers(search: string, page: number) {
  return useQuery({
    queryKey: ["sa", "users", search, page],
    queryFn: () =>
      apiRequest<{ data: SaUser[]; meta: { page: number; per_page: number; total: number } }>(
        `/super-admin/users?page=${page}&per_page=25${search ? `&search=${encodeURIComponent(search)}` : ""}`
      ),
  });
}

export function useSaUser(id: string) {
  return useQuery({ queryKey: ["sa", "user", id], queryFn: () => apiRequest<SaUserDetail>(`/super-admin/users/${id}`) });
}

export function useSaUserActions() {
  const queryClient = useQueryClient();
  const { impersonate } = useAuth();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["sa"] });

  const create = useMutation({
    mutationFn: (user: { name: string; email: string; password?: string; is_super_admin: boolean }) =>
      apiRequest<SaUser>("/super-admin/users", { method: "POST", body: user }),
    onSuccess: reload,
    onError: showError,
  });
  const update = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: { name?: string; display_name?: string; email?: string; password?: string; is_super_admin?: boolean } }) =>
      apiRequest(`/super-admin/users/${id}`, { method: "PATCH", body: changes }),
    onSuccess: () => {
      showSuccess("User updated");
      reload();
    },
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/super-admin/users/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });
  const logInAs = useMutation({
    mutationFn: (id: string) => apiRequest<LoginResponse>(`/super-admin/users/${id}/impersonate`, { method: "POST" }),
    onSuccess: (session) => {
      if (session.stores.length === 0) return showError("This person is not in any store yet, so there is nothing to open.");
      impersonate(session); // the banner at the top brings you back
      window.location.href = "/tickets";
    },
    onError: showError,
  });
  const revokeSessions = useMutation({
    mutationFn: (id: string) => apiRequest<{ revoked: number }>(`/super-admin/users/${id}/revoke-sessions`, { method: "POST" }),
    onSuccess: ({ revoked }) => {
      showSuccess(`Logged out of ${revoked} session${revoked === 1 ? "" : "s"}`);
      reload();
    },
    onError: showError,
  });

  const removeAvatar = useMutation({
    mutationFn: (id: string) => apiRequest(`/super-admin/users/${id}/avatar`, { method: "DELETE" }),
    onSuccess: () => {
      showSuccess("Picture removed");
      reload();
    },
    onError: showError,
  });
  const testEmail = useMutation({
    mutationFn: (id: string) => apiRequest<{ sent_to: string }>(`/super-admin/users/${id}/test-email`, { method: "POST" }),
    onSuccess: ({ sent_to }) => showSuccess(`Test email sent to ${sent_to}`),
    onError: showError,
  });
  const loginLink = useMutation({
    mutationFn: (id: string) => apiRequest<{ url: string; expires_in_minutes: number }>(`/super-admin/users/${id}/impersonation-link`, { method: "POST" }),
    onError: showError,
  });

  return {
    removeAvatar: removeAvatar.mutate,
    sendTestEmail: testEmail.mutate,
    isSendingTestEmail: testEmail.isPending,
    makeLoginLink: loginLink.mutateAsync, // { url, expires_in_minutes }
    createUser: create.mutateAsync,
    updateUser: (id: string, changes: Parameters<typeof update.mutate>[0]["changes"]) => update.mutate({ id, changes }),
    deleteUser: remove.mutateAsync,
    logInAs: logInAs.mutate,
    revokeSessions: revokeSessions.mutate,
  };
}

// ---------- Platform banners ----------

export function useSaBanners() {
  return useQuery({ queryKey: ["sa", "banners"], queryFn: () => apiRequest<SaBanner[]>("/super-admin/banners") });
}

export function useSaBannerActions() {
  const queryClient = useQueryClient();
  const reload = () => {
    queryClient.invalidateQueries({ queryKey: ["sa", "banners"] });
    queryClient.invalidateQueries({ queryKey: ["platform-banners"] }); // the bar at the top of the app
  };

  const create = useMutation({
    mutationFn: (banner: SaBannerInput) => apiRequest<SaBanner>("/super-admin/banners", { method: "POST", body: banner }),
    onSuccess: reload,
    onError: showError,
  });
  const update = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<SaBannerInput> }) =>
      apiRequest<SaBanner>(`/super-admin/banners/${id}`, { method: "PATCH", body: changes }),
    onSuccess: reload,
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/super-admin/banners/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    createBanner: create.mutateAsync,
    updateBanner: update.mutateAsync,
    deleteBanner: remove.mutate,
  };
}

// ---------- Agent bots and platform apps ----------

export function useSaBots() {
  return useQuery({ queryKey: ["sa", "bots"], queryFn: () => apiRequest<SaBot[]>("/super-admin/agent-bots") });
}

export function useSaApps() {
  return useQuery({ queryKey: ["sa", "apps"], queryFn: () => apiRequest<SaApp[]>("/super-admin/platform-apps") });
}

/** kind "agent-bots" or "platform-apps": both work the same way */
export function useSaAppActions(kind: "agent-bots" | "platform-apps") {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["sa"] });

  const create = useMutation({
    mutationFn: (body: Record<string, string>) => apiRequest<SaBot & SaApp>(`/super-admin/${kind}`, { method: "POST", body }),
    onSuccess: reload,
    onError: showError,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, string> }) => apiRequest(`/super-admin/${kind}/${id}`, { method: "PATCH", body }),
    onSuccess: reload,
    onError: showError,
  });
  const newToken = useMutation({
    mutationFn: (id: string) => apiRequest<SaBot & SaApp>(`/super-admin/${kind}/${id}/token`, { method: "POST" }),
    onSuccess: reload,
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/super-admin/${kind}/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    create: create.mutateAsync, // the answer includes the token (shown once)
    update: (id: string, body: Record<string, string>) => update.mutate({ id, body }),
    newToken: newToken.mutateAsync,
    remove: remove.mutate,
  };
}

// ---------- Settings ----------

export function useSaSettings() {
  return useQuery({ queryKey: ["sa", "settings"], queryFn: () => apiRequest<SaSettingsPage[]>("/super-admin/settings") });
}

export function useSaSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ page, values }: { page: string; values: Record<string, string | number | boolean | null> }) =>
      apiRequest<SaSettingsPage[]>(`/super-admin/settings/${page}`, { method: "PUT", body: { values } }),
    onSuccess: (pages) => {
      queryClient.setQueryData(["sa", "settings"], pages);
      showSuccess("Settings saved");
    },
    onError: showError,
  });
}

// ---------- Monitor ----------

export function useSaHealth() {
  return useQuery({ queryKey: ["sa", "health"], queryFn: () => apiRequest<SaHealth>("/super-admin/monitor/health"), refetchInterval: 30_000 });
}

export function useSaDiagnostics(email: string) {
  return useQuery({
    queryKey: ["sa", "diagnostics", email],
    enabled: !!email,
    retry: false,
    queryFn: () => apiRequest<SaDiagnostics>(`/super-admin/monitor/diagnostics?email=${encodeURIComponent(email)}`),
  });
}
