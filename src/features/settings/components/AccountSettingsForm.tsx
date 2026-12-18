"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useAccount, useAccountActions } from "../hooks/useAccount";
import type { AccountSettings } from "@/types/settings";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { SettingsCard } from "./SettingsCard";
import { DeleteAccountCard } from "./DeleteAccountCard";

const LANGUAGES = ["English", "Urdu", "Arabic"];
const CURRENCIES = ["Rs. (PKR)", "$ (USD)", "AED (AED)"];
const AUTO_RESOLVE = [0, 1, 3, 7, 14, 30]; // days, 0 = off

// Account settings: general info, auto-resolve, notifications.
// The form starts fresh when you switch store from the sidebar (and once the settings are loaded).
export function AccountSettingsForm() {
  const currentStoreId = useWorkspaceStore((s) => s.currentStoreId);
  const { account } = useAccount(); // from the backend
  if (!account) return <p className="p-6 text-[12px] text-theme-text-dim">Loading account settings…</p>;
  return <AccountForm key={currentStoreId} account={account} />;
}

function AccountForm({ account }: { account: AccountSettings }) {
  const { updateAccount } = useAccountActions();
  const { currentStoreId, renameStore } = useWorkspaceStore();
  const [draft, setDraft] = useState(account);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<typeof draft>) => {
    setDraft({ ...draft, ...changes });
    setSaved(false);
  };

  const isValid = draft.name.trim() && /\S+@\S+\.\S+/.test(draft.supportEmail);

  return (
    <div className="space-y-4">
      <SettingsCard title="General" description="Your account name, language and how prices are shown.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Account name" error={!draft.name.trim() ? "Account name is required" : ""}>
            <Input value={draft.name} onChange={(e) => change({ name: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Support email" error={!/\S+@\S+\.\S+/.test(draft.supportEmail) ? "Enter a valid email" : ""}>
            <Input value={draft.supportEmail} onChange={(e) => change({ supportEmail: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Language">
            <Select value={draft.language} onChange={(e) => change({ language: e.target.value })} className="h-8 w-full">
              {LANGUAGES.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Currency" help="Used for amounts in OmniDesk, like a customer's total spent. Shopify orders show their own currency.">
            <Select value={draft.currency} onChange={(e) => change({ currency: e.target.value })} className="h-8 w-full">
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </FormField>
        </div>
      </SettingsCard>

      <SettingsCard title="Auto-resolve tickets" description="Close tickets automatically when the customer stops replying.">
        <FormField label="Resolve after">
          <Select value={draft.autoResolveDays} onChange={(e) => change({ autoResolveDays: Number(e.target.value) })} className="h-8 w-48">
            {AUTO_RESOLVE.map((d) => (
              <option key={d} value={d}>
                {d === 0 ? "Off" : `${d} day${d > 1 ? "s" : ""} of no reply`}
              </option>
            ))}
          </Select>
        </FormField>
        {draft.autoResolveDays > 0 && (
          <FormField label="Message sent when resolving">
            <textarea
              rows={2}
              value={draft.autoResolveMessage}
              onChange={(e) => change({ autoResolveMessage: e.target.value })}
              className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary focus:outline-none resize-y"
            />
          </FormField>
        )}
      </SettingsCard>

      <SettingsCard title="Conversations">
        {[
          { key: "continuityViaEmail", title: "Continue chats by email", text: "If a website visitor leaves, replies reach them by email (when we know their email).", soon: false },
          // Not built yet: shown switched off and locked until voice notes are really turned into text
          { key: "audioTranscription", title: "Transcribe voice notes", text: "Voice notes from customers are turned into text in the ticket.", soon: true },
        ].map((item) => (
          <div key={item.key} className={`flex items-center gap-3 ${item.soon ? "opacity-60" : ""}`}>
            <Switch
              checked={item.soon ? false : draft[item.key as "continuityViaEmail" | "audioTranscription"]}
              onCheckedChange={(on) => change({ [item.key]: on })}
              label={item.title}
              disabled={item.soon}
            />
            <div>
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-theme-text-primary">
                {item.title}
                {item.soon && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[9.5px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">Coming soon</span>
                )}
              </p>
              <p className="text-[11.5px] text-theme-text-muted">{item.text}</p>
            </div>
          </div>
        ))}
      </SettingsCard>

      <SettingsCard title="Notifications">
        <div className="flex items-center gap-3">
          <Switch checked={draft.urgentAudioAlert} onCheckedChange={(on) => change({ urgentAudioAlert: on })} label="Audio alert for urgent tickets" />
          <div>
            <p className="text-[12.5px] font-medium text-theme-text-primary">Audio alert for urgent tickets</p>
            <p className="text-[11.5px] text-theme-text-muted">Everyone hears three quick beeps when a customer writes on an Urgent ticket.</p>
          </div>
        </div>
      </SettingsCard>

      <div className="flex items-center gap-3">
        <Button
          icon="save"
          disabled={!isValid}
          onClick={async () => {
            const ok = await updateAccount(draft).then(() => true, () => false); // errors are shown by the hook
            if (!ok) return;
            renameStore(currentStoreId, draft.name.trim()); // the sidebar store name follows
            setSaved(true);
          }}
        >
          Update settings
        </Button>
        {saved && <span className="text-[12px] text-emerald-600 dark:text-emerald-400">✓ Account settings updated</span>}
      </div>

      <SettingsCard title="Account ID" description="Give this number to OmniDesk support when you need help.">
        <code className="px-2 py-1 rounded bg-theme-cardalt border border-theme-border-rim font-mono text-[13px] text-theme-text-primary" aria-label="Account ID">
          {account.accountId}
        </code>
      </SettingsCard>

      <DeleteAccountCard accountName={account.name} />
    </div>
  );
}
