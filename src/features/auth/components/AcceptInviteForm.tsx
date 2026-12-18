"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAcceptInvite, useInvite } from "../hooks/useAuthApi";
import { AuthButton, AuthField, AuthMessage, AuthPanel } from "./AuthPanel";

// The link from the invite email: choose a password and start working in the store
export function AcceptInviteForm({ token }: { token: string }) {
  const router = useRouter();
  const invite = useInvite(token);
  const accept = useAcceptInvite();
  const [password, setPassword] = useState("");

  if (invite.isLoading) return <AuthPanel title="Your invite" subtitle="Checking the link…">{null}</AuthPanel>;
  if (!invite.data) {
    return (
      <AuthPanel title="This invite link doesn't work" subtitle="It was used already or it expired.">
        <AuthMessage kind="error">{invite.error?.message ?? "Ask the store's administrator to send a new invite."}</AuthMessage>
      </AuthPanel>
    );
  }

  const { email, store_name, has_password } = invite.data;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    accept.mutate({ token, password: has_password ? undefined : password }, { onSuccess: () => router.push("/tickets") });
  };

  return (
    <AuthPanel title={`Join ${store_name}`} subtitle={`You're invited as ${email}.`}>
      {accept.error && <AuthMessage kind="error">{accept.error.message}</AuthMessage>}
      <form onSubmit={submit} className="flex flex-col gap-4">
        {!has_password && <AuthField label="Choose a password (at least 8 characters)" type="password" value={password} onChange={setPassword} autoComplete="new-password" />}
        <AuthButton disabled={(!has_password && password.length < 8) || accept.isPending}>{accept.isPending ? "Joining…" : `Join ${store_name}`}</AuthButton>
      </form>
    </AuthPanel>
  );
}
