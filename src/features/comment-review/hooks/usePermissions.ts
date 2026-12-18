"use client";

import { useAuth } from "@/providers/AuthProvider";

/** UI-side permission checks. The API enforces the same rules independently. */
export function usePermissions() {
  const { user } = useAuth();
  const isAdmin = user?.accessRole === "admin";
  return {
    role: user?.accessRole ?? "agent",
    canManageRules: isAdmin,
    canManageAiSettings: isAdmin,
  };
}
