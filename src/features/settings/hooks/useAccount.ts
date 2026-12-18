"use client";

// Account (the store's own settings) ↔ backend (Settings → Account settings)
//   GET /account · PATCH /account (administrators)
//   GET /account/sso · PUT /account/sso (administrators) — Settings → Security: SAML single sign-on

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { AccountSettings } from "@/types/settings";
import { useSettingsStore } from "./useSettingsStore";

interface ApiAccount {
  account_number: string;
  name: string;
  support_email: string | null;
  language: string; // "en"
  currency: string; // "PKR"
  auto_resolve_days: number;
  auto_resolve_message: string | null;
  continuity_via_email: boolean;
  audio_transcription: boolean;
  urgent_audio_alert: boolean;
}

// The form shows names, the backend keeps codes
const LANGUAGE_CODES: Record<string, string> = { English: "en", Urdu: "ur", Arabic: "ar" };
const languageName = (code: string) => Object.keys(LANGUAGE_CODES).find((name) => LANGUAGE_CODES[name] === code) ?? "English";
const CURRENCY_LABELS: Record<string, string> = { PKR: "Rs. (PKR)", USD: "$ (USD)", AED: "AED (AED)" };
const currencyCode = (label: string) => label.match(/\((\w{3})\)/)?.[1] ?? "PKR"; // "Rs. (PKR)" → "PKR"

/** The open store's settings (required attributes: see useCustomAttributes; SSO: useSsoSettings below). */
export function useAccount() {
  const demo = useSettingsStore((s) => s.account);
  const query = useQuery({ queryKey: ["account"], queryFn: () => apiRequest<ApiAccount>("/account") });
  const a = query.data;

  const account: AccountSettings | undefined = a && {
    ...demo,
    accountId: Number(a.account_number),
    name: a.name,
    supportEmail: a.support_email ?? "",
    language: languageName(a.language),
    currency: CURRENCY_LABELS[a.currency] ?? a.currency,
    autoResolveDays: a.auto_resolve_days,
    autoResolveMessage: a.auto_resolve_message ?? "",
    continuityViaEmail: a.continuity_via_email,
    audioTranscription: a.audio_transcription,
    urgentAudioAlert: a.urgent_audio_alert,
  };
  // currency: the store's currency code ("PKR"), for amounts shown anywhere in the app (formatCurrency)
  return { account, currency: a?.currency ?? "PKR", isLoading: query.isLoading };
}

export function useAccountActions() {
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: (a: AccountSettings) =>
      apiRequest("/account", {
        method: "PATCH",
        body: {
          name: a.name,
          support_email: a.supportEmail,
          language: LANGUAGE_CODES[a.language] ?? "en",
          currency: currencyCode(a.currency),
          auto_resolve_days: a.autoResolveDays,
          auto_resolve_message: a.autoResolveMessage,
          continuity_via_email: a.continuityViaEmail,
          audio_transcription: a.audioTranscription,
          urgent_audio_alert: a.urgentAudioAlert,
        },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["account"] }),
    onError: showError,
  });
  return { updateAccount: update.mutateAsync, isSaving: update.isPending };
}

// ---------- Settings → Security: SAML single sign-on ----------

export interface SsoSettings {
  enabled: boolean;
  ssoUrl: string;
  certificate: string;
}

interface ApiSso {
  enabled: boolean;
  idp_sso_url: string | null;
  idp_certificate: string | null;
}

export function useSsoSettings() {
  const query = useQuery({
    queryKey: ["account", "sso"],
    queryFn: () => apiRequest<ApiSso>("/account/sso"),
    select: (s): SsoSettings => ({ enabled: s.enabled, ssoUrl: s.idp_sso_url ?? "", certificate: s.idp_certificate ?? "" }),
  });
  return { sso: query.data, isLoading: query.isLoading };
}

export function useSaveSso() {
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (sso: SsoSettings) =>
      apiRequest("/account/sso", { method: "PUT", body: { enabled: sso.enabled, idp_sso_url: sso.ssoUrl.trim() || null, idp_certificate: sso.certificate.trim() || null } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["account", "sso"] }),
  });
  return { saveSso: save.mutateAsync, isSaving: save.isPending };
}
