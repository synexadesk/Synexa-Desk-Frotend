"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { API_URL } from "@/lib/api-client";
import { useInboxActions } from "../hooks/useInboxes";
import { channelInfo } from "../constants";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";
import { ConnectChannelCard } from "./ConnectChannelCard";
import { ForwardEmailCard } from "./ForwardEmailCard";
import { ImapSettingsCard } from "./ImapSettingsCard";
import { SmtpSettingsCard } from "./SmtpSettingsCard";
import { OAuthEmailCard } from "./OAuthEmailCard";
import { TiktokSignInCard } from "./TiktokSignInCard";

// Inbox → Configuration: channel details, Connect (provider keys), website → widget code,
// Shopify → connect the store, email → forwarding, IMAP and SMTP
export function InboxConfigurationTab({ inbox }: { inbox: Inbox }) {
  // Chosen when the inbox was added (Gmail / Outlook / Other); saving passwords switches it to "other"
  const signInWith = inbox.channel === "email" && (inbox.config.provider === "google" || inbox.config.provider === "microsoft") ? inbox.config.provider : null;
  const [usePasswords, setUsePasswords] = useState(false);
  const { updateInbox, connectShopify, isConnecting } = useInboxActions();
  const [config, setConfig] = useState(inbox.config);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const info = channelInfo(inbox.channel);
  // The real widget: served by the backend, the inbox's token says which inbox it belongs to
  const embedCode = `<script src="${API_URL}/widget.js" data-token="${inbox.channelKey ?? ""}" defer></script>`;

  const copy = () => {
    navigator.clipboard?.writeText(embedCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const save = async () => {
    const isSaved = await updateInbox(inbox.id, { config }); // false = refused (the reason is shown)
    if (!isSaved) return;
    setSaved(true);
  };

  return (
    <div className="space-y-4">
      {info.fields.length > 0 && (
        <SettingsCard title={`${info.label} details`}>
          {info.fields.map((field) => (
            <FormField key={field.key} label={field.label}>
              <Input
                value={config[field.key] ?? ""}
                onChange={(e) => {
                  setConfig({ ...config, [field.key]: e.target.value });
                  setSaved(false);
                }}
                placeholder={field.placeholder}
                className="h-8 w-full"
              />
            </FormField>
          ))}
          <SaveRow onSave={save} saved={saved} />
        </SettingsCard>
      )}

      {info.credentials && <ConnectChannelCard inbox={inbox} />}
      {inbox.channel === "tiktok" && <TiktokSignInCard inbox={inbox} />}

      {inbox.channel === "web" && (
        <SettingsCard title="Widget code" description="Paste this before the closing </body> tag of your website (Shopify: theme.liquid).">
          <pre className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-[11.5px] font-mono text-theme-text-primary whitespace-pre-wrap break-all">{embedCode}</pre>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" icon="content_copy" onClick={copy}>
              {copied ? "Copied!" : "Copy code"}
            </Button>
            <a href={`${API_URL}/widget-demo.html`} target="_blank" rel="noreferrer" className="text-[12px] underline text-theme-text-primary">
              Try the demo shop page
            </a>
          </div>
        </SettingsCard>
      )}

      {inbox.channel === "shopify" && (
        <SettingsCard
          title="Connect your Shopify store"
          description="Opens Shopify, where the store owner approves OmniDesk. After that the chat can be turned on in the theme (App embeds) and orders show next to tickets."
        >
          <p className="text-[12px] text-theme-text-muted">
            {inbox.connectionStatus === "connected" ? `● Connected · ${inbox.channelKey}` : "● Not connected yet"}
          </p>
          <Button icon="storefront" disabled={!config.storeUrl || isConnecting} onClick={() => connectShopify(config.storeUrl.trim())}>
            Connect {config.storeUrl || "the store"}
          </Button>
        </SettingsCard>
      )}

      {/* Email: Gmail / Outlook sign in with their account; any other mailbox uses IMAP + SMTP passwords */}
      {signInWith && <OAuthEmailCard inbox={inbox} provider={signInWith} />}
      {signInWith && !usePasswords && (
        <button type="button" onClick={() => setUsePasswords(true)} className="text-[11.5px] text-theme-text-muted underline cursor-pointer">
          Use IMAP + SMTP with a password instead
        </button>
      )}
      {inbox.channel === "email" && (!signInWith || usePasswords) && (
        <>
          <ForwardEmailCard inbox={inbox} />
          <ImapSettingsCard inbox={inbox} />
          <SmtpSettingsCard inbox={inbox} />
        </>
      )}
    </div>
  );
}
