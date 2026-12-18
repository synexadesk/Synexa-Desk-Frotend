"use client";

import { useState } from "react";
import type { ImapSettings, Inbox } from "@/types";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { DEFAULT_IMAP, EMAIL_PROVIDERS, hasErrors, serverErrors } from "../emailServer";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";
import { ServerFields } from "./ServerFields";
import { ProviderQuickFill } from "./ProviderQuickFill";

// IMAP = how OmniDesk reads the emails customers send to this inbox
export function ImapSettingsCard({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const [draft, setDraft] = useState<ImapSettings>(inbox.imap ?? { ...DEFAULT_IMAP, login: inbox.config.email ?? "" });
  const [provider, setProvider] = useState<(typeof EMAIL_PROVIDERS)[number]>();
  const [showErrors, setShowErrors] = useState(false);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<ImapSettings>) => {
    setDraft({ ...draft, ...changes });
    setSaved(false);
  };

  const errors = serverErrors(draft);

  const save = async () => {
    if (draft.enabled && hasErrors(errors)) return setShowErrors(true);
    const isSaved = await updateInbox(inbox.id, { imap: draft }); // false = refused (the reason is shown)
    if (!isSaved) return;
    setShowErrors(false);
    setSaved(true);
  };

  return (
    <SettingsCard title="IMAP" description="Set your IMAP details so OmniDesk can read the emails customers send to this address.">
      <label className="flex items-start gap-2 cursor-pointer">
        <Switch checked={draft.enabled} onCheckedChange={(on) => change({ enabled: on })} label="Enable IMAP configuration for this inbox" />
        <span>
          <span className="block text-[12.5px] font-medium text-theme-text-primary">Enable IMAP configuration for this inbox</span>
          <span className="block text-[11.5px] text-theme-text-muted">Enabling IMAP lets you receive emails in OmniDesk.</span>
        </span>
      </label>

      {draft.enabled && (
        <>
          <ProviderQuickFill
            picked={provider}
            onPick={(p) => {
              setProvider(p);
              change({ address: p.imap, port: "993", ssl: true });
            }}
          />
          <ServerFields values={draft} errors={showErrors ? errors : {}} onChange={change} addressPlaceholder="imap.gmail.com" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
            <label className="flex items-center gap-2 cursor-pointer h-8">
              <Switch checked={draft.ssl} onCheckedChange={(on) => change({ ssl: on, port: on ? "993" : "143" })} label="Enable SSL" />
              <span className="text-[12.5px] text-theme-text-primary">Enable SSL</span>
              <span className="text-[11px] text-theme-text-muted">(port 993; without SSL 143)</span>
            </label>
            <FormField label="Authentication">
              <Select value={draft.auth} onChange={(e) => change({ auth: e.target.value as ImapSettings["auth"] })} className="h-8 w-full">
                <option value="plain">plain</option>
                <option value="login">login</option>
                <option value="cram-md5">cram-md5</option>
              </Select>
            </FormField>
          </div>
        </>
      )}

      <SaveRow onSave={save} saved={saved} label="Update IMAP settings" />
    </SettingsCard>
  );
}
