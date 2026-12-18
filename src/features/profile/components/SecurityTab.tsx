"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { SettingsCard } from "@/features/settings/components/SettingsCard";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useProfile, useProfileActions, useSessions } from "../hooks/useProfile";

// Change password, two-factor login and logged-in devices
export function SecurityTab() {
  return (
    <div className="space-y-4">
      <PasswordCard />
      <TwoFactorCard />
      <SessionsCard />
    </div>
  );
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong");

function PasswordCard() {
  const { changePassword } = useProfileActions();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [showErrors, setShowErrors] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const errors = {
    current: !form.current ? "Enter your current password" : saveError,
    next: form.next.length < 8 ? "Use at least 8 characters" : form.next === form.current ? "New password must be different" : "",
    confirm: form.confirm !== form.next ? "Passwords don't match" : "",
  };

  const save = async () => {
    if (errors.current || errors.next || errors.confirm) return setShowErrors(true);
    setIsSaving(true);
    try {
      await changePassword({ current: form.current, next: form.next }); // shows "Password changed"
      setForm({ current: "", next: "", confirm: "" });
      setShowErrors(false);
    } catch (error) {
      setSaveError(errorText(error)); // e.g. "Your current password is not right"
      setShowErrors(true);
    }
    setIsSaving(false);
  };

  const field = (key: keyof typeof form, label: string) => (
    <FormField label={label} error={showErrors ? errors[key] : ""}>
      <Input
        type="password"
        value={form[key]}
        onChange={(e) => {
          setForm({ ...form, [key]: e.target.value });
          setSaveError("");
        }}
        className="h-8 w-full"
      />
    </FormField>
  );

  return (
    <SettingsCard title="Password" description="Changing your password logs you out on your other devices.">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {field("current", "Current password")}
        {field("next", "New password")}
        {field("confirm", "Confirm new password")}
      </div>
      <Button icon="lock_reset" size="sm" disabled={isSaving} onClick={save}>
        {isSaving ? "Saving…" : "Change password"}
      </Button>
    </SettingsCard>
  );
}

// Off → "Set up" → scan the QR code (or type the key) → type one code → On
function TwoFactorCard() {
  const { mfaEnabled } = useProfile().profile;
  const { startMfa, enableMfa, disableMfa } = useProfileActions();
  const [setup, setSetup] = useState<{ secret: string; otpauth_url: string } | null>(null);
  const [isTurningOff, setIsTurningOff] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const reset = () => {
    setSetup(null);
    setIsTurningOff(false);
    setCode("");
    setPassword("");
    setError("");
  };

  const verify = async () => {
    if (!/^\d{6}$/.test(code)) return setError("Enter the 6-digit code from your app");
    try {
      await enableMfa(code);
      reset();
    } catch (e) {
      setError(errorText(e));
    }
  };

  const turnOff = async () => {
    try {
      await disableMfa(password);
      reset();
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <SettingsCard title="Two-factor login" description="Ask for a code from an authenticator app (Google Authenticator, Authy…) when you log in.">
      {mfaEnabled && !isTurningOff && (
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11.5px] font-semibold">On</span>
          <span className="flex-1 text-[12px] text-theme-text-muted">Your account is protected with two-factor login.</span>
          <Button variant="danger-outline" size="sm" onClick={() => setIsTurningOff(true)}>
            Turn off
          </Button>
        </div>
      )}

      {mfaEnabled && isTurningOff && (
        <div className="flex items-start gap-2">
          <FormField label="Your password" error={error}>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-8 w-56" />
          </FormField>
          <Button variant="danger-outline" size="sm" className="mt-5" disabled={!password} onClick={turnOff}>
            Turn off two-factor
          </Button>
          <Button variant="ghost" size="sm" className="mt-5" onClick={reset}>
            Cancel
          </Button>
        </div>
      )}

      {!mfaEnabled && setup && (
        <div className="space-y-2">
          <p className="text-[12px] text-theme-text-secondary">1. Scan this QR code with your authenticator app:</p>
          <div className="inline-block p-2 rounded-lg bg-white">
            <QRCodeSVG value={setup.otpauth_url} size={148} aria-label="Two-factor QR code" />
          </div>
          <p className="text-[12px] text-theme-text-secondary">
            Can&apos;t scan? Add an account with this key:{" "}
            <code className="px-1.5 py-0.5 rounded bg-theme-cardalt font-mono text-[12px]" aria-label="Two-factor key">
              {setup.secret.match(/.{1,4}/g)?.join(" ")}
            </code>
          </p>
          <p className="text-[12px] text-theme-text-secondary">2. Enter the 6-digit code the app shows.</p>
          <div className="flex items-start gap-2">
            <FormField label="Code" error={error}>
              <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" className="h-8 w-32 font-mono" />
            </FormField>
            <Button size="sm" className="mt-5" onClick={verify}>
              Verify
            </Button>
            <Button variant="ghost" size="sm" className="mt-5" onClick={reset}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {!mfaEnabled && !setup && (
        <Button variant="secondary" size="sm" icon="shield_lock" onClick={async () => setSetup(await startMfa())}>
          Set up two-factor login
        </Button>
      )}
    </SettingsCard>
  );
}

function SessionsCard() {
  const sessions = useSessions();
  const { endSession, endOtherSessions } = useProfileActions();
  const others = sessions.filter((s) => !s.current);

  return (
    <SettingsCard title="Active sessions" description="Devices that are logged in to your account.">
      <ul className="divide-y divide-theme-border-subtle">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-2">
            <span className="material-symbols-outlined text-[20px] text-theme-text-muted">{/iPhone|Android|Mobile/.test(s.device) ? "smartphone" : "computer"}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-medium text-theme-text-primary truncate">{s.device}</p>
              <p className="text-[11px] text-theme-text-muted">
                {s.location} · {s.current ? "Active now" : <>Last active <TimeAgo date={s.lastActive} /></>}
              </p>
            </div>
            {s.current ? (
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">This device</span>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => endSession(s.id)}>
                Log out
              </Button>
            )}
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <Button variant="danger-outline" size="sm" onClick={endOtherSessions}>
          Log out all other devices
        </Button>
      )}
    </SettingsCard>
  );
}
