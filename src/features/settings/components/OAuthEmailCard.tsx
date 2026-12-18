"use client";

import type { Inbox } from "@/types";
import { Button } from "@/components/ui/button";
import { useInboxActions } from "../hooks/useInboxes";
import { SettingsCard } from "./SettingsCard";

const COMPANY = { google: "Google", microsoft: "Microsoft" } as const;

// Gmail / Outlook inbox: "Sign in with Google / Microsoft" instead of IMAP + SMTP passwords.
// The button opens the provider's page; it sends you back here when done.
export function OAuthEmailCard({ inbox, provider }: { inbox: Inbox; provider: "google" | "microsoft" }) {
  const { signInToEmail, isOpeningSignIn } = useInboxActions();
  const company = COMPANY[provider];
  const isSignedIn = inbox.emailSignedInWith === provider;
  const isWorking = isSignedIn && inbox.connectionStatus === "connected";

  return (
    <SettingsCard
      title={isSignedIn ? `Connected with ${company}` : `Sign in with ${company}`}
      description={
        isSignedIn
          ? `OmniDesk reads and sends email for ${inbox.config.email} through your ${company} account.`
          : `Allow OmniDesk to read and send this inbox's email. No passwords to copy.`
      }
    >
      <div className="flex items-center gap-2">
        {isSignedIn && (
          <span
            className={`px-2 py-0.5 rounded text-[11.5px] font-semibold ${
              isWorking ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
            }`}
          >
            {isWorking ? "Connected" : "Not working"}
          </span>
        )}
        <span className="flex-1 text-[12px] text-theme-text-muted">
          {isSignedIn ? `If ${company} stops the access, sign in again.` : `You will be sent to ${company} and back.`}
        </span>
        <Button variant={isSignedIn ? "secondary" : "primary"} size="sm" icon={isSignedIn ? "sync" : "login"} disabled={isOpeningSignIn} onClick={() => signInToEmail(inbox.id, provider)}>
          {isOpeningSignIn ? "Opening…" : isSignedIn ? "Sign in again" : `Sign in with ${company}`}
        </Button>
      </div>
      {isSignedIn && inbox.lastError && <p className="text-[11.5px] text-rose-600 dark:text-rose-400">{inbox.lastError}</p>}
    </SettingsCard>
  );
}
