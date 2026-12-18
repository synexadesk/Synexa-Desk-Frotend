"use client";

import { useState } from "react";
import Link from "next/link";
import { useResetPassword } from "../hooks/useAuthApi";
import { AuthButton, AuthField, AuthMessage, AuthPanel } from "./AuthPanel";

// The link from the reset email: choose a new password (you are logged out everywhere after)
export function ResetPasswordForm({ token }: { token: string }) {
  const reset = useResetPassword();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const mismatch = again !== "" && again !== password;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    reset.mutate({ token, password });
  };

  if (reset.isSuccess) {
    return (
      <AuthPanel title="Password changed" subtitle="You were logged out everywhere. Log in with your new password.">
        <Link href="/auth" className="text-center font-headline-sm text-primary underline">Log in</Link>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel title="Choose a new password" subtitle="At least 8 characters.">
      {!token && <AuthMessage kind="error">This link is missing its code. Open the link from the email again.</AuthMessage>}
      {reset.error && <AuthMessage kind="error">{reset.error.message}</AuthMessage>}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <AuthField label="New password" type="password" value={password} onChange={setPassword} autoComplete="new-password" />
        <AuthField label="New password again" type="password" value={again} onChange={setAgain} autoComplete="new-password" />
        {mismatch && <AuthMessage kind="error">The two passwords are not the same.</AuthMessage>}
        <AuthButton disabled={!token || password.length < 8 || again !== password || reset.isPending}>
          {reset.isPending ? "Saving…" : "Save new password"}
        </AuthButton>
      </form>
    </AuthPanel>
  );
}
