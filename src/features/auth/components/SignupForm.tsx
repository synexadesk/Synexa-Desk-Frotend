"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSignup } from "../hooks/useAuthApi";
import { AuthButton, AuthField, AuthMessage, AuthPanel } from "./AuthPanel";

// Sign up: a new store with you as its administrator
export function SignupForm() {
  const router = useRouter();
  const signup = useSignup();
  const [form, setForm] = useState({ name: "", email: "", password: "", store_name: "" });
  const set = (key: keyof typeof form) => (value: string) => setForm({ ...form, [key]: value });
  const isValid = form.name.trim() && /\S+@\S+\.\S+/.test(form.email) && form.password.length >= 8 && form.store_name.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    signup.mutate({ ...form, email: form.email.trim().toLowerCase() }, { onSuccess: () => router.push("/tickets") });
  };

  return (
    <AuthPanel title="Create your account" subtitle="Your store's support inbox, ready in a minute.">
      {signup.error && <AuthMessage kind="error">{signup.error.message}</AuthMessage>}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <AuthField label="Your name" value={form.name} onChange={set("name")} autoComplete="name" />
        <AuthField label="Work email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        <AuthField label="Password (at least 8 characters)" type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
        <AuthField label="Store name" value={form.store_name} onChange={set("store_name")} autoComplete="organization" />
        <AuthButton disabled={!isValid || signup.isPending}>{signup.isPending ? "Creating…" : "Create account"}</AuthButton>
      </form>
    </AuthPanel>
  );
}
