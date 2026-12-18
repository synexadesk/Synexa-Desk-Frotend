"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { showError, showSuccess } from "@/stores/toast-store";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { useInbox } from "../hooks/useInboxes";
import { channelInfo } from "../constants";
import { InboxSettingsTab } from "./InboxSettingsTab";
import { InboxCollaboratorsTab } from "./InboxCollaboratorsTab";
import { BusinessHoursTab } from "./BusinessHoursTab";
import { InboxConfigurationTab } from "./InboxConfigurationTab";
import { InboxBotTab } from "./InboxBotTab";
import { InboxCsatTab } from "./InboxCsatTab";
import { InboxTriageTab } from "./InboxTriageTab";
import { PreChatFormTab } from "./PreChatFormTab";
import { WidgetBuilderTab } from "./WidgetBuilderTab";

const TABS = [
  { id: "settings", label: "Settings" },
  { id: "collaborators", label: "Collaborators" },
  { id: "hours", label: "Business hours" },
  { id: "configuration", label: "Configuration" },
  { id: "csat", label: "CSAT" },
  { id: "triage", label: "Triage", emailOnly: true },
  { id: "prechat", label: "Pre-chat form", webOnly: true },
  { id: "widget", label: "Widget builder", webOnly: true },
  { id: "bot", label: "Bot" },
] as const;

type Tab = (typeof TABS)[number]["id"];

// One inbox's page: header + tabs (Pre-chat form and Widget builder only for the website)
export function InboxDetail({ inboxId }: { inboxId: string }) {
  const { inbox, isLoading } = useInbox(inboxId); // from the backend
  const search = useSearchParams();
  const [tab, setTab] = useState<Tab>(TABS.some((t) => t.id === search.get("tab")) ? (search.get("tab") as Tab) : "settings");
  useSignInResult();

  if (isLoading) return <p className="p-6 text-[12px] text-theme-text-dim">Loading inbox…</p>;

  if (!inbox) {
    return (
      <div className="text-center py-16">
        <p className="text-[14px] font-semibold text-theme-text-primary">Inbox not found</p>
        <Link href="/settings/inboxes" className="text-[12px] underline text-theme-text-primary">
          Back to inboxes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/settings/inboxes" title="Back to inboxes" className="w-8 h-8 rounded-lg flex items-center justify-center text-theme-text-muted hover:bg-theme-subtle">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        </Link>
        <ChannelIcon channel={inbox.channel} className="w-8 h-8" />
        <div>
          <p className="text-[15px] font-semibold text-theme-text-primary">{inbox.name}</p>
          <p className="text-[11.5px] text-theme-text-muted">{channelInfo(inbox.channel).label}</p>
        </div>
      </div>

      <nav className="flex gap-1 border-b border-theme-border-subtle overflow-x-auto overflow-y-hidden">
        {TABS.filter((t) => (!("webOnly" in t) || inbox.channel === "web") && (!("emailOnly" in t) || inbox.channel === "email")).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-2 text-[12.5px] whitespace-nowrap border-b-2 -mb-px cursor-pointer ${
              tab === t.id ? "border-zinc-900 dark:border-zinc-100 font-semibold text-theme-text-primary" : "border-transparent text-theme-text-muted hover:text-theme-text-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* key = fresh form state when switching inboxes */}
      {tab === "settings" && <InboxSettingsTab key={inbox.id} inbox={inbox} />}
      {tab === "collaborators" && <InboxCollaboratorsTab key={inbox.id} inbox={inbox} />}
      {tab === "hours" && <BusinessHoursTab key={inbox.id} inbox={inbox} />}
      {tab === "configuration" && <InboxConfigurationTab key={inbox.id} inbox={inbox} />}
      {tab === "csat" && <InboxCsatTab key={inbox.id} inbox={inbox} />}
      {tab === "triage" && <InboxTriageTab key={inbox.id} inbox={inbox} />}
      {tab === "prechat" && <PreChatFormTab key={inbox.id} inbox={inbox} />}
      {tab === "widget" && <WidgetBuilderTab key={inbox.id} inbox={inbox} />}
      {tab === "bot" && <InboxBotTab inbox={inbox} />}
    </div>
  );
}

// Back from "Sign in with Google / Microsoft / TikTok": say how it went, then clean the address bar
function useSignInResult() {
  const search = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const signedIn = search.get("signed_in"); // the email address or TikTok account
  const error = search.get("sign_in_error");
  const shown = useRef<string | null>(null); // once per result (React may run this effect twice)

  useEffect(() => {
    const result = signedIn ?? error;
    if (!result || shown.current === result) return;
    shown.current = result;
    if (signedIn) showSuccess(`Signed in as ${signedIn}. New messages come into this inbox now.`);
    else showError(error ?? "Sign-in failed");
    router.replace(`${pathname}?tab=configuration`);
  }, [signedIn, error, pathname, router]);
}
