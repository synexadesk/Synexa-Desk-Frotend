"use client";

// Inboxes ↔ backend (Settings → Inboxes)
//   GET /inboxes · GET /inboxes/:id · POST /inboxes · PATCH /inboxes/:id · DELETE /inboxes/:id
//   POST /inboxes/:id/connect      check the provider's keys and save them (encrypted)
//   POST /inboxes/:id/disconnect
//   GET / PUT /inboxes/:id/email-settings   IMAP + SMTP (passwords are never sent back)
//   POST /inboxes/:id/email-sign-in/:provider   Gmail / Outlook: the Google / Microsoft sign-in page
//   POST /inboxes/:id/tiktok-sign-in             TikTok: TikTok's sign-in page
//   POST /shopify/connect          → the Shopify page where the shop approves OmniDesk

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import { DEFAULT_DAYS } from "@/stores/inbox-store";
import type { ChannelType } from "@/types";
import type { BusinessDay, ImapSettings, Inbox, PreChatField, SmtpSettings, WidgetLook } from "@/types/settings";

// ---------- What the backend sends ----------

interface ApiInbox {
  id: string;
  name: string;
  channel_type: ChannelType;
  assistant_id: string | null;
  greeting_enabled: boolean;
  greeting_message: string | null;
  auto_assign: boolean;
  csat_enabled: boolean;
  email_triage_mode: "off" | "label" | "close";
  csat_display_type: "emoji" | "star";
  csat_message: string | null;
  business_hours_enabled: boolean;
  timezone: string;
  out_of_office_message: string | null;
  config: Record<string, unknown>;
  prechat_enabled: boolean;
  prechat_message: string | null;
  prechat_fields: PreChatField[];
  widget_settings: Partial<WidgetLook>;
  channel_key: string | null;
  connection_status: Inbox["connectionStatus"];
  last_error: string | null;
  inbox_members?: { member_id: string }[]; // the agents who work here
  inbox_business_hours?: { day_of_week: number; is_open: boolean; opens_at: string; closes_at: string }[]; // 0 = Sunday
}

interface ApiEmailSettings {
  email_address: string;
  provider: string; // google | microsoft (signed in) | other (passwords)
  forward_to_address: string | null;
  imap_enabled: boolean;
  imap_address: string | null;
  imap_port: number | null;
  imap_login: string | null;
  imap_ssl: boolean;
  imap_auth: ImapSettings["auth"];
  smtp_enabled: boolean;
  smtp_address: string | null;
  smtp_port: number | null;
  smtp_login: string | null;
  smtp_domain: string | null;
  smtp_encryption: SmtpSettings["encryption"];
  smtp_verify_mode: SmtpSettings["verifyMode"];
  smtp_auth: SmtpSettings["auth"];
}

// ---------- Backend → the Inbox the screens use ----------

function toInbox(i: ApiInbox, email?: ApiEmailSettings | null): Inbox {
  return {
    id: i.id,
    name: i.name,
    channel: i.channel_type,
    assistantId: i.assistant_id,
    greetingEnabled: i.greeting_enabled,
    greetingMessage: i.greeting_message ?? "",
    csatEnabled: i.csat_enabled,
    triageMode: i.email_triage_mode,
    autoAssign: i.auto_assign,
    collaboratorIds: (i.inbox_members ?? []).map((m) => m.member_id),
    businessHours: {
      enabled: i.business_hours_enabled,
      timezone: i.timezone,
      days: toDays(i.inbox_business_hours ?? []),
      outOfOfficeMessage: i.out_of_office_message ?? "",
    },
    config: Object.fromEntries(Object.entries(i.config ?? {}).map(([key, value]) => [key, String(value ?? "")])),
    csat: { displayType: i.csat_display_type, message: i.csat_message ?? "" },
    preChat: i.prechat_enabled || i.prechat_fields.length ? { enabled: i.prechat_enabled, message: i.prechat_message ?? "", fields: i.prechat_fields } : undefined,
    widget: Object.keys(i.widget_settings ?? {}).length ? (i.widget_settings as WidgetLook) : undefined,
    imap: email ? toImap(email) : undefined,
    smtp: email ? toSmtp(email) : undefined,
    emailSignedInWith: email?.provider === "google" || email?.provider === "microsoft" ? email.provider : undefined,
    channelKey: i.channel_key,
    connectionStatus: i.connection_status,
    lastError: i.last_error,
  };
}

// The backend's day rows (0 = Sunday, "1970-01-01T09:00:00.000Z") → Monday…Sunday, "09:00". Days not saved yet use the defaults.
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function toDays(rows: NonNullable<ApiInbox["inbox_business_hours"]>): BusinessDay[] {
  return DEFAULT_DAYS.map((day) => {
    const row = rows.find((r) => DAY_NAMES[r.day_of_week] === day.day);
    return row ? { day: day.day, open: row.is_open, from: row.opens_at.slice(11, 16), to: row.closes_at.slice(11, 16) } : day;
  });
}
const toApiDays = (days: BusinessDay[]) =>
  days.map((d) => ({ day_of_week: DAY_NAMES.indexOf(d.day), is_open: d.open, opens_at: d.from, closes_at: d.to }));

// Passwords are never sent back: the boxes stay empty ("leave empty to keep the saved one")
const toImap = (e: ApiEmailSettings): ImapSettings => ({
  enabled: e.imap_enabled,
  address: e.imap_address ?? "",
  port: e.imap_port ? String(e.imap_port) : "993",
  login: e.imap_login ?? "",
  password: "",
  ssl: e.imap_ssl,
  auth: e.imap_auth,
});

const toSmtp = (e: ApiEmailSettings): SmtpSettings => ({
  enabled: e.smtp_enabled,
  address: e.smtp_address ?? "",
  port: e.smtp_port ? String(e.smtp_port) : "587",
  login: e.smtp_login ?? "",
  password: "",
  domain: e.smtp_domain ?? "",
  encryption: e.smtp_encryption,
  verifyMode: e.smtp_verify_mode,
  auth: e.smtp_auth,
});

// ---------- Reading ----------

const NO_INBOXES: Inbox[] = [];

export function useInboxes() {
  const query = useQuery({
    queryKey: ["inboxes"],
    queryFn: () => apiRequest<ApiInbox[]>("/inboxes"),
    select: (list) => list.map((i) => toInbox(i)),
  });
  return { inboxes: query.data ?? NO_INBOXES, isLoading: query.isLoading };
}

/** One inbox (email inboxes also get their IMAP / SMTP settings) */
export function useInbox(id: string) {
  const query = useQuery({
    queryKey: ["inbox", id],
    queryFn: async () => {
      const inbox = await apiRequest<ApiInbox>(`/inboxes/${id}`);
      const email = inbox.channel_type === "email" ? await apiRequest<ApiEmailSettings | null>(`/inboxes/${id}/email-settings`) : null;
      return toInbox(inbox, email);
    },
  });
  return { inbox: query.data, isLoading: query.isLoading };
}

// ---------- Changing ----------

export function useInboxActions() {
  const queryClient = useQueryClient();
  const reload = (id?: string) => {
    queryClient.invalidateQueries({ queryKey: ["inboxes"] });
    if (id) queryClient.invalidateQueries({ queryKey: ["inbox", id] });
  };

  const create = useMutation({
    mutationFn: (inbox: { name: string; channel: ChannelType; config: Record<string, string> }) =>
      apiRequest<ApiInbox>("/inboxes", { method: "POST", body: { name: inbox.name, channel_type: inbox.channel, config: inbox.config } }),
    onSuccess: () => reload(),
    onError: showError,
  });

  // Gmail / Outlook / TikTok: go to the provider's sign-in page; it sends the admin back to this inbox's Configuration tab
  const signIn = useMutation({
    mutationFn: ({ id, provider }: { id: string; provider: "google" | "microsoft" | "tiktok" }) =>
      apiRequest<{ url: string }>(provider === "tiktok" ? `/inboxes/${id}/tiktok-sign-in` : `/inboxes/${id}/email-sign-in/${provider}`, { method: "POST" }),
    onSuccess: ({ url }) => {
      window.location.href = url;
    },
    onError: showError,
  });

  const update = useMutation({
    mutationFn: async ({ id, changes }: { id: string; changes: Partial<Inbox> }) => {
      const body = toPatch(changes);
      if (Object.values(body).some((value) => value !== undefined)) await apiRequest(`/inboxes/${id}`, { method: "PATCH", body });
      if (changes.imap || changes.smtp) await saveEmailSettings(queryClient.getQueryData<Inbox>(["inbox", id]), changes);
    },
    onSuccess: (_, { id }) => reload(id),
    onError: (error, { id }) => {
      showError(error);
      reload(id);
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/inboxes/${id}`, { method: "DELETE" }),
    onSuccess: () => reload(),
    onError: showError,
  });

  const connect = useMutation({
    mutationFn: ({ id, credentials }: { id: string; credentials: Record<string, string> }) =>
      // shown_once: a key made by OmniDesk (API channel) — the only time it is shown
      apiRequest<{ webhook_url: string | null; warning: string | null; shown_once: Record<string, string> | null }>(`/inboxes/${id}/connect`, {
        method: "POST",
        body: { credentials },
      }),
    onSuccess: (_, { id }) => {
      showSuccess("Connected");
      reload(id);
    },
    onError: (error, { id }) => {
      showError(error);
      reload(id); // shows the error status
    },
  });

  const disconnect = useMutation({
    mutationFn: (id: string) => apiRequest(`/inboxes/${id}/disconnect`, { method: "POST" }),
    onSuccess: (_, id) => reload(id),
    onError: showError,
  });

  const shopify = useMutation({
    mutationFn: (shop: string) => apiRequest<{ install_url: string }>("/shopify/connect", { method: "POST", body: { shop } }),
    onSuccess: ({ install_url }) => (window.location.href = install_url), // the shop approves OmniDesk on Shopify
    onError: showError,
  });

  return {
    createInbox: create.mutateAsync,
    signInToEmail: (id: string, provider: "google" | "microsoft") => signIn.mutate({ id, provider }),
    signInToTiktok: (id: string) => signIn.mutate({ id, provider: "tiktok" }),
    isOpeningSignIn: signIn.isPending,
    // true = saved, false = refused (the reason is shown as a message), so a screen only says "Saved" when it is
    updateInbox: (id: string, changes: Partial<Inbox>) => update.mutateAsync({ id, changes }).then(() => true, () => false),
    deleteInbox: remove.mutate,
    connectInbox: connect.mutateAsync,
    disconnectInbox: disconnect.mutate,
    connectShopify: shopify.mutate,
    isConnecting: connect.isPending || shopify.isPending,
  };
}

// The Inbox fields the screens change → the backend's field names (undefined = not changed)
function toPatch(c: Partial<Inbox>) {
  return {
    name: c.name,
    assistant_id: c.assistantId,
    greeting_enabled: c.greetingEnabled,
    greeting_message: c.greetingMessage,
    auto_assign: c.autoAssign,
    csat_enabled: c.csatEnabled,
    email_triage_mode: c.triageMode,
    csat_display_type: c.csat?.displayType,
    csat_message: c.csat?.message,
    business_hours_enabled: c.businessHours?.enabled,
    business_hours: c.businessHours ? toApiDays(c.businessHours.days) : undefined,
    member_ids: c.collaboratorIds,
    timezone: c.businessHours?.timezone,
    out_of_office_message: c.businessHours?.outOfOfficeMessage,
    config: c.config,
    prechat_enabled: c.preChat?.enabled,
    prechat_message: c.preChat?.message,
    prechat_fields: c.preChat?.fields,
    widget_settings: c.widget,
  };
}

// IMAP and SMTP are saved together. An empty password box keeps the saved password.
function saveEmailSettings(current: Inbox | undefined, changes: Partial<Inbox>) {
  if (!current) throw new Error("The inbox is still loading, try again");
  const imap = changes.imap ?? current.imap;
  const smtp = changes.smtp ?? current.smtp;
  const emailAddress = current.config.email || imap?.login || smtp?.login;
  if (!emailAddress) throw new Error("Add the inbox's email address first (Configuration → Email details)");
  return apiRequest(`/inboxes/${current.id}/email-settings`, {
    method: "PUT",
    body: {
      email_address: emailAddress,
      imap_enabled: imap?.enabled ?? false,
      imap_address: imap?.address || undefined,
      imap_port: imap?.port ? Number(imap.port) : undefined,
      imap_login: imap?.login || undefined,
      imap_password: imap?.password || undefined,
      imap_ssl: imap?.ssl,
      smtp_enabled: smtp?.enabled ?? false,
      smtp_address: smtp?.address || undefined,
      smtp_port: smtp?.port ? Number(smtp.port) : undefined,
      smtp_login: smtp?.login || undefined,
      smtp_password: smtp?.password || undefined,
      smtp_encryption: smtp?.encryption,
      smtp_domain: smtp?.domain || undefined,
    },
  });
}
