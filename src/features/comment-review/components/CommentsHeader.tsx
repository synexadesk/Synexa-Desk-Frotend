"use client";

import type { AccessRole } from "@/types";
import { useAuth } from "@/providers/AuthProvider";

// Title bar at the top of every Comments page
export function CommentsHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="flex items-center gap-3 px-4 py-2.5 border-b border-theme-border-subtle bg-theme-panel flex-shrink-0">
      <div className="min-w-0">
        <h1 className="text-[14px] font-bold text-theme-text-primary">{title}</h1>
        <p className="text-[11.5px] text-theme-text-muted truncate">{description}</p>
      </div>
      {process.env.NODE_ENV !== "production" && <DevRoleSwitcher />}
    </header>
  );
}

// Development only: switch between Admin and Agent to test "admin only" pages
function DevRoleSwitcher() {
  const { user, setAccessRole } = useAuth();

  return (
    <label className="ml-auto flex items-center gap-1 text-[10.5px] text-theme-text-dim flex-shrink-0" title="Development only">
      <span className="font-mono uppercase">Role</span>
      <select
        value={user?.accessRole ?? "agent"}
        onChange={(e) => setAccessRole(e.target.value as AccessRole)}
        className="h-6 px-1 rounded-md bg-theme-card border border-dashed border-theme-border-rim text-[11px] text-theme-text-primary cursor-pointer"
      >
        <option value="admin">Admin</option>
        <option value="agent">Agent</option>
      </select>
    </label>
  );
}
