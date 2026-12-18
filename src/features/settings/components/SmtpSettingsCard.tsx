"use client";

import { useState } from "react";
import type { Inbox, SmtpSettings } from "@/types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { DEFAULT_SMTP, EMAIL_PROVIDERS, hasErrors, serverErrors } from "../emailServer";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";
import { ServerFields } from "./ServerFields";
import { ProviderQuickFill } from "./ProviderQuickFill";

const ENCRYPTIONS = [
  { id: "ssl", label: "SSL/TLS", port: "465" },
  { id: "starttls", label: "STARTTLS", port: "587" },
] as const;

const VERIFY_MODES: SmtpSettings["verifyMode"][] = ["none", "peer", "client_once", "fail_if_no_peer_cert"];
const AUTH_TYPES: SmtpSettings["auth"][] = ["plain", "login", "cram-md5", "xoauth", "xoauth2", "ntlm", "gssapi"];

// SMTP = how OmniDesk sends your replies from this email address
export function SmtpSettingsCard({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const email = inbox.config.email ?? "";
  const [draft, setDraft] = useState<SmtpSettings>(inbox.smtp ?? { ...DEFAULT_SMTP, login: email, domain: email.split("@")[1] ?? "" });
  const [provider, setProvider] = useState<(typeof EMAIL_PROVIDERS)[number]>();
  const [showErrors, setShowErrors] = useState(false);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<SmtpSettings>) => {
    setDraft({ ...draft, ...changes });
    setSaved(false);
  };

  const errors = { ...serverErrors(draft), domain: !draft.domain.trim() ? "Domain is required, e.g. yourstore.com" : "" };

  const save = async () => {
    if (draft.enabled && hasErrors(errors)) return setShowErrors(true);
    const isSaved = await updateInbox(inbox.id, { smtp: draft }); // false = refused (the reason is shown)
    if (!isSaved) return;
    setShowErrors(false);
    setSaved(true);
  };

  return (
    <SettingsCard title="SMTP" description="Set your SMTP details so your replies are sent from this email address.">
      <label className="flex items-start gap-2 cursor-pointer">
        <Switch checked={draft.enabled} onCheckedChange={(on) => change({ enabled: on })} label="Enable SMTP configuration for this inbox" />
        <span>
          <span className="block text-[12.5px] font-medium text-theme-text-primary">Enable SMTP configuration for this inbox</span>
          <span className="block text-[11.5px] text-theme-text-muted">Enabling SMTP lets you send emails from OmniDesk.</span>
        </span>
      </label>

      {draft.enabled && (
        <>
          <ProviderQuickFill
            picked={provider}
            onPick={(p) => {
              setProvider(p);
              change({ address: p.smtp, port: p.smtpPort, encryption: p.encryption });
            }}
          />
          <ServerFields values={draft} errors={showErrors ? errors : {}} onChange={change} addressPlaceholder="smtp.gmail.com" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FormField label="Domain" error={showErrors ? errors.domain : ""}>
              <Input value={draft.domain} onChange={(e) => change({ domain: e.target.value })} placeholder="yourstore.com" className="h-8 w-full font-mono" />
            </FormField>
            <FormField label="Encryption" help="The port changes to match (465 or 587).">
              <div className="flex gap-2" role="radiogroup" aria-label="Encryption">
                {ENCRYPTIONS.map((enc) => (
                  <button
                    key={enc.id}
                    type="button"
                    role="radio"
                    aria-checked={draft.encryption === enc.id}
                    onClick={() => change({ encryption: enc.id, port: enc.port })}
                    className={`flex-1 h-8 rounded-lg border text-[12px] cursor-pointer ${
                      draft.encryption === enc.id ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected font-semibold text-theme-text-primary" : "border-theme-border-rim text-theme-text-secondary hover:bg-theme-subtle"
                    }`}
                  >
                    {enc.label}
                  </button>
                ))}
              </div>
            </FormField>
            <FormField label="Open SSL verify mode">
              <Select value={draft.verifyMode} onChange={(e) => change({ verifyMode: e.target.value as SmtpSettings["verifyMode"] })} className="h-8 w-full">
                {VERIFY_MODES.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Authentication">
              <Select value={draft.auth} onChange={(e) => change({ auth: e.target.value as SmtpSettings["auth"] })} className="h-8 w-full">
                {AUTH_TYPES.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </Select>
            </FormField>
          </div>
        </>
      )}

      <SaveRow onSave={save} saved={saved} label="Update SMTP settings" />
    </SettingsCard>
  );
}
