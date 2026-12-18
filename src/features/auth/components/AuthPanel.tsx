"use client";

import Link from "next/link";

// The right side of the login screen with one card (used by sign up, forgot / reset password, accept invite)
export function AuthPanel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="w-full lg:w-[40%] xl:w-[38%] bg-surface-container-low flex items-center justify-center p-4 sm:p-6 xl:p-8 relative shadow-2xl h-full lg:overflow-y-auto">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-secondary-container/10" />
      <div className="w-full max-w-md mx-auto relative z-10 my-auto">
        <div className="bg-surface-container rounded-2xl p-6 sm:p-7 xl:p-8 shadow-xl flex flex-col gap-5 border border-outline-variant/15">
          <div className="space-y-1.5">
            <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{title}</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">{subtitle}</p>
          </div>
          {children}
          <Link href="/auth" className="text-center font-label-sm text-label-sm text-primary hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </section>
  );
}

/** A labelled box, styled like the login form */
export function AuthField({
  label,
  type = "text",
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-label-md text-label-md text-on-surface">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-md text-body-md px-4 py-3 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-surface-container transition-all"
      />
    </label>
  );
}

/** The big button at the bottom of a form */
export function AuthButton({ children, disabled }: { children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="mt-1 w-full py-3.5 px-6 rounded-lg bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed font-headline-sm text-headline-sm font-semibold shadow-lg disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
    >
      {children}
    </button>
  );
}

/** Red box (error) or green box (done) */
export function AuthMessage({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-lg p-3 text-body-sm font-body-sm flex items-start gap-2.5 ${
        kind === "error" ? "bg-error-container text-on-error-container" : "bg-surface-container-highest text-primary"
      }`}
    >
      <span className="material-symbols-outlined text-[18px] shrink-0">{kind === "error" ? "error" : "check_circle"}</span>
      <span>{children}</span>
    </div>
  );
}
