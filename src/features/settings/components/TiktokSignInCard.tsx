"use client";

import type { Inbox } from "@/types";
import { Button } from "@/components/ui/button";
import { useInboxActions } from "../hooks/useInboxes";
import { SettingsCard } from "./SettingsCard";

// TikTok inbox: "Sign in with TikTok" (a TikTok business account). The button opens TikTok's page; it sends you back here.
export function TiktokSignInCard({ inbox }: { inbox: Inbox }) {
  const { signInToTiktok, isOpeningSignIn } = useInboxActions();
  const isConnected = inbox.connectionStatus === "connected" && !!inbox.channelKey;
  const account = inbox.config.username ? `@${inbox.config.username}` : "your TikTok account";

  return (
    <SettingsCard
      title={isConnected ? `Connected with TikTok` : "Sign in with TikTok"}
      description={
        isConnected
          ? `Direct messages to ${account} come into this inbox, and replies go back to TikTok.`
          : "Use a TikTok business account. OmniDesk asks to read and send its direct messages."
      }
    >
      <div className="flex items-center gap-2">
        {isConnected && (
          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11.5px] font-semibold">Connected</span>
        )}
        <span className="flex-1 text-[12px] text-theme-text-muted">
          {isConnected ? "If TikTok stops the access, sign in again." : "You will be sent to TikTok and back."}
        </span>
        <Button variant={isConnected ? "secondary" : "primary"} size="sm" icon={isConnected ? "sync" : "login"} disabled={isOpeningSignIn} onClick={() => signInToTiktok(inbox.id)}>
          {isOpeningSignIn ? "Opening…" : isConnected ? "Sign in again" : "Sign in with TikTok"}
        </Button>
      </div>
      {inbox.lastError && <p className="text-[11.5px] text-amber-600 dark:text-amber-400">{inbox.lastError}</p>}
    </SettingsCard>
  );
}
