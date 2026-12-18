"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { SettingsCard } from "@/features/settings/components/SettingsCard";
import { useProfile, useProfileActions } from "../hooks/useProfile";

// Personal API token for your own tools ("Authorization: Bearer omd_usr_…").
// Only its first characters are saved where we can read them, so the full token is shown once: right after making it.
export function AccessTokenTab() {
  const { accessToken } = useProfile().profile;
  const { newAccessToken } = useProfileActions();
  const [newToken, setNewToken] = useState(""); // the full token, until you leave this page
  const [copied, setCopied] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const makeToken = async () => {
    setIsConfirming(false);
    setNewToken((await newAccessToken()).token);
    setCopied(false);
  };

  return (
    <SettingsCard title="Access token" description="Use this token to call the OmniDesk API from your own tools. Keep it secret, like a password.">
      {newToken ? (
        <>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-2 rounded-lg bg-theme-cardalt border border-theme-border-rim font-mono text-[12.5px] text-theme-text-primary truncate" aria-label="Access token">
              {newToken}
            </code>
            <Button
              variant="secondary"
              size="sm"
              icon="content_copy"
              onClick={() => {
                navigator.clipboard?.writeText(newToken);
                setCopied(true);
              }}
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <p className="text-[11.5px] text-amber-700 dark:text-amber-300">Copy it now. For your safety it is not shown again.</p>
        </>
      ) : accessToken ? (
        <code className="block px-3 py-2 rounded-lg bg-theme-cardalt border border-theme-border-rim font-mono text-[12.5px] text-theme-text-primary" aria-label="Access token">
          {accessToken.prefix}
          {"•".repeat(20)}
        </code>
      ) : (
        <p className="text-[12.5px] text-theme-text-muted">You don&apos;t have a token yet.</p>
      )}

      {accessToken || newToken ? (
        <Button variant="danger-outline" size="sm" icon="autorenew" onClick={() => setIsConfirming(true)}>
          Reset token
        </Button>
      ) : (
        <Button size="sm" icon="key" onClick={makeToken}>
          Create token
        </Button>
      )}

      <ConfirmDialog
        open={isConfirming}
        title="Reset access token?"
        description="The old token stops working right away. Anything using it must be updated with the new one."
        confirmLabel="Reset token"
        destructive
        onConfirm={makeToken}
        onCancel={() => setIsConfirming(false)}
      />
    </SettingsCard>
  );
}
