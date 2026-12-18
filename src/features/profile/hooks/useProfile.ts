"use client";

// Profile settings ↔ backend. Everything about the person who is logged in.
//   GET   /profile                         name, photo, preferences, audio alerts, 2FA on/off, token prefix
//   PATCH /profile                         change any of those (a new email needs the current password)
//   POST  /profile/password                new password (logs out your other devices)
//   GET   /profile/sessions                where you are logged in
//   DELETE /profile/sessions/:id  ·  POST /profile/sessions/end-others
//   GET/PUT /profile/notification-settings   email / push per event (for the open store)
//   POST  /profile/mfa/setup | enable | disable   two-factor login
//   POST  /profile/access-token            a new personal API token (shown once)
//   PATCH /agents/me                       your status: online / busy / offline, accept new tickets

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import { useAuth } from "@/providers/AuthProvider";
import { useAgentActions, useAgents } from "@/features/settings/hooks/useAgents";

export const NOTIFICATION_EVENTS = [
  { id: "ticket_created", label: "A new ticket is created" },
  { id: "ticket_assigned", label: "A ticket is assigned to you" },
  { id: "mentioned", label: "You are mentioned in a private note" },
  { id: "new_message", label: "A new message arrives in your ticket" },
  { id: "sla_breach", label: "A ticket is about to miss its SLA" },
];

export interface Profile {
  name: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  language: string;
  fontSize: "small" | "default" | "large";
  sendHotkey: "enter" | "cmd_enter";
  signature: string;
  signatureEnabled: boolean;
  audio: { tone: "ding" | "bell" | "none"; events: "all" | "assigned"; onlyWhenTabHidden: boolean };
  mfaEnabled: boolean;
  accessToken: { prefix: string; createdAt: string } | null; // the full token is shown only once
}

export interface ProfileSession {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export type NotificationSettings = Record<string, { email: boolean; push: boolean }>;

// ---------- What the backend sends ----------

interface ApiProfile {
  name: string;
  display_name: string | null;
  email: string;
  avatar_url: string | null;
  ui_language: string;
  font_size: Profile["fontSize"];
  send_hotkey: Profile["sendHotkey"];
  signature: string | null;
  signature_enabled: boolean;
  audio_tone: Profile["audio"]["tone"];
  audio_events: Profile["audio"]["events"];
  audio_only_when_hidden: boolean;
  mfa_enabled: boolean;
  access_token?: { token_prefix: string; created_at: string } | null;
}

interface ApiSession {
  id: string;
  device: string | null;
  ip_address: string | null;
  location: string | null;
  last_active_at: string;
  current: boolean;
}

function toProfile(p: ApiProfile): Profile {
  return {
    name: p.name,
    displayName: p.display_name ?? "",
    email: p.email,
    avatarUrl: p.avatar_url ?? "",
    language: p.ui_language,
    fontSize: p.font_size,
    sendHotkey: p.send_hotkey,
    signature: p.signature ?? "",
    signatureEnabled: p.signature_enabled,
    audio: { tone: p.audio_tone, events: p.audio_events, onlyWhenTabHidden: p.audio_only_when_hidden },
    mfaEnabled: p.mfa_enabled,
    accessToken: p.access_token ? { prefix: p.access_token.token_prefix, createdAt: p.access_token.created_at } : null,
  };
}

// Only the fields that changed, in the backend's names
type ProfileChanges = Partial<Omit<Profile, "audio" | "mfaEnabled" | "accessToken">> & { audio?: Partial<Profile["audio"]>; currentPassword?: string };
function toBody(c: ProfileChanges) {
  return {
    name: c.name,
    display_name: c.displayName,
    email: c.email,
    current_password: c.currentPassword,
    avatar_url: c.avatarUrl,
    ui_language: c.language,
    font_size: c.fontSize,
    send_hotkey: c.sendHotkey,
    signature: c.signature,
    signature_enabled: c.signatureEnabled,
    audio_tone: c.audio?.tone,
    audio_events: c.audio?.events,
    audio_only_when_hidden: c.audio?.onlyWhenTabHidden,
  };
}

function toSession(s: ApiSession): ProfileSession {
  return { id: s.id, device: deviceName(s.device), location: s.location || s.ip_address || "Unknown place", lastActive: s.last_active_at, current: s.current };
}

// "Mozilla/5.0 (Macintosh; …) Chrome/131…" → "Chrome on macOS"
function deviceName(userAgent: string | null) {
  if (!userAgent) return "Unknown device";
  const browser = /Edg\//.test(userAgent) ? "Edge" : /Firefox\//.test(userAgent) ? "Firefox" : /Chrome\//.test(userAgent) ? "Chrome" : /Safari\//.test(userAgent) ? "Safari" : null;
  const system = /iPhone|iPad/.test(userAgent) ? "iPhone" : /Android/.test(userAgent) ? "Android" : /Mac OS X|Macintosh/.test(userAgent) ? "macOS" : /Windows/.test(userAgent) ? "Windows" : /Linux/.test(userAgent) ? "Linux" : null;
  if (!browser) return userAgent.slice(0, 60); // an app or script: show what it calls itself
  return system ? `${browser} on ${system}` : browser;
}

// Shown for the first moment, before the profile has loaded
const DEFAULT_PROFILE: Profile = {
  name: "",
  displayName: "",
  email: "",
  avatarUrl: "",
  language: "en",
  fontSize: "default",
  sendHotkey: "cmd_enter",
  signature: "",
  signatureEnabled: false,
  audio: { tone: "ding", events: "assigned", onlyWhenTabHidden: true },
  mfaEnabled: false,
  accessToken: null,
};
const NO_SESSIONS: ProfileSession[] = [];

// ---------- Reading ----------

export function useProfile() {
  const query = useQuery({ queryKey: ["profile"], queryFn: () => apiRequest<ApiProfile>("/profile"), select: toProfile });
  return { profile: query.data ?? DEFAULT_PROFILE, isLoading: query.isLoading };
}

export function useSessions() {
  const query = useQuery({ queryKey: ["profile", "sessions"], queryFn: () => apiRequest<ApiSession[]>("/profile/sessions"), select: (list) => list.map(toSession) });
  return query.data ?? NO_SESSIONS;
}

export function useNotificationSettings() {
  const query = useQuery({ queryKey: ["profile", "notification-settings"], queryFn: () => apiRequest<NotificationSettings>("/profile/notification-settings") });
  return query.data;
}

/** You as an agent of the open store (name, photo, role, online status) — from Settings → Agents */
export function useMe() {
  const { user } = useAuth();
  const { agents } = useAgents();
  const { updateMyStatus } = useAgentActions();
  return { me: agents.find((a) => a.id === user?.memberId), updateMyStatus };
}

// ---------- Changing ----------

export function useProfileActions() {
  const queryClient = useQueryClient();

  // Saved right away on screen, then on the backend (undone if the backend says no)
  const update = useMutation({
    mutationFn: (changes: ProfileChanges) => apiRequest<ApiProfile>("/profile", { method: "PATCH", body: toBody(changes) }),
    onMutate: (changes) => {
      const before = queryClient.getQueryData<ApiProfile>(["profile"]);
      const shown = withoutEmpty({ ...toBody(changes), current_password: undefined });
      if (before) queryClient.setQueryData(["profile"], { ...before, ...shown });
      return { before };
    },
    onError: (error, _changes, context) => {
      if (context?.before) queryClient.setQueryData(["profile"], context.before);
      showError(error);
    },
    onSuccess: (saved) => {
      queryClient.setQueryData<ApiProfile>(["profile"], (old) => ({ ...old, ...saved }));
      queryClient.invalidateQueries({ queryKey: ["agents"] }); // your name and photo there too
    },
  });

  const changePassword = useMutation({
    mutationFn: (p: { current: string; next: string }) =>
      apiRequest("/profile/password", { method: "POST", body: { current_password: p.current, new_password: p.next } }),
    onSuccess: () => {
      showSuccess("Password changed. Your other devices were logged out.");
      queryClient.invalidateQueries({ queryKey: ["profile", "sessions"] });
    },
  });

  const saveNotificationSettings = useMutation({
    mutationFn: (settings: NotificationSettings) =>
      apiRequest<NotificationSettings>("/profile/notification-settings", { method: "PUT", body: { settings } }),
    onMutate: (settings) => queryClient.setQueryData(["profile", "notification-settings"], settings),
    onSuccess: (saved) => queryClient.setQueryData(["profile", "notification-settings"], saved),
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: ["profile", "notification-settings"] });
      showError(error);
    },
  });

  // Sessions
  const reloadSessions = () => queryClient.invalidateQueries({ queryKey: ["profile", "sessions"] });
  const endSession = useMutation({ mutationFn: (id: string) => apiRequest(`/profile/sessions/${id}`, { method: "DELETE" }), onSuccess: reloadSessions, onError: showError });
  const endOtherSessions = useMutation({ mutationFn: () => apiRequest("/profile/sessions/end-others", { method: "POST" }), onSuccess: reloadSessions, onError: showError });

  // Two-factor
  const reloadProfile = () => queryClient.invalidateQueries({ queryKey: ["profile"] });
  const startMfa = useMutation({ mutationFn: () => apiRequest<{ secret: string; otpauth_url: string }>("/profile/mfa/setup", { method: "POST" }), onError: showError });
  const enableMfa = useMutation({ mutationFn: (code: string) => apiRequest("/profile/mfa/enable", { method: "POST", body: { code } }), onSuccess: reloadProfile });
  const disableMfa = useMutation({ mutationFn: (password: string) => apiRequest("/profile/mfa/disable", { method: "POST", body: { password } }), onSuccess: reloadProfile });

  // Personal API token
  const newAccessToken = useMutation({
    mutationFn: () => apiRequest<{ token: string }>("/profile/access-token", { method: "POST" }),
    onSuccess: reloadProfile,
    onError: showError,
  });

  return {
    updateProfile: update.mutate,
    saveProfile: update.mutateAsync, // the Profile tab waits for the answer (to show "saved" or the error)
    isSavingProfile: update.isPending,
    changePassword: changePassword.mutateAsync,
    saveNotificationSettings: saveNotificationSettings.mutate,
    endSession: endSession.mutate,
    endOtherSessions: () => endOtherSessions.mutate(),
    startMfa: startMfa.mutateAsync,
    enableMfa: enableMfa.mutateAsync,
    disableMfa: disableMfa.mutateAsync,
    newAccessToken: newAccessToken.mutateAsync,
  };
}

// { font_size: "large", name: undefined } → { font_size: "large" }
function withoutEmpty(body: object) {
  return Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined));
}
