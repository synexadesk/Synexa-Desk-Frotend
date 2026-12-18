"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useAccount, useSaveSso, useSsoSettings, type SsoSettings } from "../hooks/useAccount";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";

// Security: SAML single sign-on (agents log in with your company account, e.g. Google Workspace or Okta).
// The settings are saved; logging in through the identity provider is not built yet.
export function SecurityForm() {
  const { sso, isLoading } = useSsoSettings();
  const accountId = useAccount().account?.accountId;
  if (isLoading || !sso) return <p className="text-[12.5px] text-theme-text-muted">Loading…</p>;
  return <SsoForm saved={sso} accountId={accountId} />;
}

function SsoForm({ saved: savedSso, accountId }: { saved: SsoSettings; accountId?: number }) {
  const { saveSso } = useSaveSso();
  const [sso, setSso] = useState(savedSso);
  const [saveError, setSaveError] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [saved, setSaved] = useState(false);
  const [origin, setOrigin] = useState("https://your-omnidesk-domain");
  useEffect(() => setOrigin(window.location.origin), []);

  const change = (changes: Partial<typeof sso>) => {
    setSso({ ...sso, ...changes });
    setSaved(false);
  };

  const errors = {
    url: !/^https:\/\/\S+$/.test(sso.ssoUrl.trim()) ? "Enter the https:// sign-in URL from your identity provider" : "",
    cert: !sso.certificate.includes("BEGIN CERTIFICATE") ? "Paste the whole certificate, including -----BEGIN CERTIFICATE-----" : "",
  };

  const save = async () => {
    if (sso.enabled && (errors.url || errors.cert)) return setShowErrors(true);
    try {
      await saveSso(sso);
      setSaveError("");
      setShowErrors(false);
      setSaved(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save");
    }
  };

  return (
    <div className="space-y-4">
      <SettingsCard title="Single sign-on (SAML)" description="Agents log in with your company account instead of a password.">
        <label className="flex items-center gap-2 cursor-pointer">
          <Switch checked={sso.enabled} onCheckedChange={(on) => change({ enabled: on })} label="Enable SAML single sign-on" />
          <span className="text-[12.5px] text-theme-text-primary">Enable SAML single sign-on</span>
        </label>
        {sso.enabled && (
          <>
            <FormField label="Identity provider sign-in URL" error={showErrors ? errors.url : ""}>
              <Input value={sso.ssoUrl} onChange={(e) => change({ ssoUrl: e.target.value })} placeholder="https://accounts.google.com/o/saml2/idp?idpid=..." className="h-8 w-full font-mono" />
            </FormField>
            <FormField label="Certificate (X.509)" error={showErrors ? errors.cert : ""}>
              <textarea
                rows={4}
                value={sso.certificate}
                onChange={(e) => change({ certificate: e.target.value })}
                placeholder={"-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"}
                aria-label="Certificate"
                className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim font-mono text-[11.5px] text-theme-text-primary focus:outline-none resize-y"
              />
            </FormField>
          </>
        )}
        {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
        <SaveRow onSave={save} saved={saved} />
      </SettingsCard>

      <SettingsCard title="Give these to your identity provider">
        <dl className="grid grid-cols-[160px_1fr] gap-y-1.5 text-[12px]">
          <dt className="text-theme-text-muted">ACS (reply) URL</dt>
          <dd className="font-mono text-theme-text-primary break-all">{origin}/auth/saml/{accountId}/callback</dd>
          <dt className="text-theme-text-muted">Entity ID</dt>
          <dd className="font-mono text-theme-text-primary break-all">{origin}/saml/sp/{accountId}</dd>
        </dl>
      </SettingsCard>
    </div>
  );
}
