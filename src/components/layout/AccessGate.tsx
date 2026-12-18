"use client";

import { canOpen, useAuth } from "@/providers/AuthProvider";

const WHO: Record<Parameters<typeof canOpen>[1], string> = {
  reports: "administrators and roles with “See reports”",
  captain: "administrators",
  contacts: "administrators, agents and roles with “Manage contacts”",
};

// Shows a section only to people who may open it (the backend refuses the others anyway, with 403).
// Everyone else sees a short note instead of a page that never loads.
export function AccessGate({ area, children }: { area: Parameters<typeof canOpen>[1]; children: React.ReactNode }) {
  const { user } = useAuth();
  if (canOpen(user, area)) return <>{children}</>;
  return (
    <div className="h-full flex flex-col items-center justify-center text-center gap-2 p-6 text-theme-text-muted">
      <span className="material-symbols-outlined text-[28px]">lock</span>
      <p className="text-[13px] font-semibold text-theme-text-primary">You don&apos;t have access to this page</p>
      <p className="text-[12px]">It is for {WHO[area]}. Ask an administrator of your store if you need it.</p>
    </div>
  );
}
