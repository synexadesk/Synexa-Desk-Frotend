"use client";

import { usePermissions } from "../hooks/usePermissions";

// Shows its content only to admins. Agents see a "locked" message.
export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { canManageRules } = usePermissions();

  if (!canManageRules) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16">
        <span className="material-symbols-outlined text-[36px] text-theme-text-dim">lock</span>
        <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">Admins only</p>
        <p className="text-[12px] text-theme-text-muted">Ask an admin if a rule needs to change.</p>
      </div>
    );
  }

  return <>{children}</>;
}
