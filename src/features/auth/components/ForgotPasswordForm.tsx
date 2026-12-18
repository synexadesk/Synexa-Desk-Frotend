"use client";

import { useState } from "react";
import { useForgotPassword } from "../hooks/useAuthApi";
import { AuthButton, AuthField, AuthMessage, AuthPanel } from "./AuthPanel";

// Forgot password: we email a link to choose a new one
export function ForgotPasswordForm() {
  const forgot = useForgotPassword();
  const [email, setEmail] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    forgot.mutate(email.trim().toLowerCase());
  };

  return (
    <AuthPanel title="Forgot your password?" subtitle="Type your email and we'll send you a link to choose a new one.">
      {forgot.isSuccess && <AuthMessage kind="success">If {email} has an account, the email is on its way. The link works for 1 hour.</AuthMessage>}
      {forgot.error && <AuthMessage kind="error">{forgot.error.message}</AuthMessage>}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <AuthField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <AuthButton disabled={!/\S+@\S+\.\S+/.test(email) || forgot.isPending}>{forgot.isPending ? "Sending…" : "Send the link"}</AuthButton>
      </form>
    </AuthPanel>
  );
}
