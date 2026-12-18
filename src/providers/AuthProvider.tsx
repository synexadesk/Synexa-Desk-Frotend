"use client";

// Who is logged in, and which store is open.
// The session (tokens + person + stores) is kept in localStorage, so a page refresh keeps you logged in.
// The backend calls for login / logout are in features/auth/hooks/useAuthApi.ts.

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest, setApiSession } from "@/lib/api-client";
import { socket } from "@/lib/socket";
import { useWorkspaceStore, STORE_FEATURES } from "@/stores/workspace-store";
import type { AccessRole } from "@/types";
import type { LoginResponse } from "@/features/auth/hooks/useAuthApi";

export interface User {
  id: string;
  memberId: string; // this person inside the open store (tickets are assigned to this id)
  name: string;
  email: string;
  /** Display title, e.g. "Administrator" */
  role: string;
  /** Permission level used for authorization (UI + API) */
  accessRole: AccessRole;
  store: string;
  avatarUrl?: string;
  isOnline: boolean;
  isSuperAdmin: boolean; // may open the Super Admin console
  /** The custom role's permissions in this store (Settings → Custom roles); null = no custom role */
  permissions: string[] | null;
}

/**
 * What a person may open (the same rules the backend checks; it refuses anything else with 403):
 *   reports   administrators, or a custom role with "See reports"
 *   captain   administrators
 *   contacts  administrators, plain agents, or a custom role with "Manage contacts"
 */
export function canOpen(user: User | null, area: "reports" | "captain" | "contacts"): boolean {
  if (!user) return false;
  if (user.accessRole === "admin") return true;
  if (area === "captain") return false;
  if (area === "reports") return !!user.permissions?.includes("report_manage");
  return !user.permissions || user.permissions.includes("contact_manage");
}

interface Session extends LoginResponse {
  storeId: string; // the open store
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isReady: boolean; // false until the saved session was read (first moment after a page load)
  startSession: (data: LoginResponse) => void;
  endSession: () => void;
  /** Dev helper: see the app as Admin or Agent */
  setAccessRole: (role: AccessRole) => void;
  /** Super Admin → "Log in as": use the app as someone else (your own session is kept to come back) */
  impersonate: (data: LoginResponse) => void;
  stopImpersonating: () => void;
  isImpersonating: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isReady: false,
  startSession: () => {},
  endSession: () => {},
  setAccessRole: () => {},
  impersonate: () => {},
  stopImpersonating: () => {},
  isImpersonating: false,
});

// ---------- localStorage ----------

const STORAGE_KEY = "omnidesk.session";
const ADMIN_KEY = "omnidesk.adminSession"; // the super admin's own session while they "log in as" someone

function readSaved(key = STORAGE_KEY): Session | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function save(session: Session | null, key = STORAGE_KEY) {
  try {
    if (session) localStorage.setItem(key, JSON.stringify(session));
    else localStorage.removeItem(key);
  } catch {
    // private window: the session just isn't remembered
  }
}

// ---------- session → what the screens use ----------

function toUser(session: Session): User | null {
  const store = session.stores.find((s) => s.tenant_id === session.storeId);
  if (!store) return null;
  const isAdmin = store.role === "administrator";
  return {
    id: session.user.id,
    memberId: store.member_id,
    name: session.user.display_name || session.user.name,
    email: session.user.email,
    role: isAdmin ? "Administrator" : "Agent",
    accessRole: isAdmin ? "admin" : "agent",
    store: store.tenant_name,
    avatarUrl: session.user.avatar_url ?? undefined,
    isOnline: true,
    isSuperAdmin: session.user.is_super_admin,
    permissions: isAdmin ? null : (store.permissions ?? null),
  };
}

// The store switcher shows the stores this person works in
function showStoresInSwitcher(session: Session) {
  useWorkspaceStore.setState({
    stores: session.stores.map((s) => ({
      id: s.tenant_id,
      name: s.tenant_name,
      domain: "",
      plan: "Shopify",
      features: STORE_FEATURES.map((f) => f.id),
      createdAt: "",
    })),
    currentStoreId: session.storeId,
  });
}

// ---------- the provider ----------

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [roleOverride, setRoleOverride] = useState<AccessRole | null>(null);
  const [isImpersonating, setIsImpersonating] = useState(false);
  const sessionRef = useRef<Session | null>(null);

  // Use a session everywhere: remember it, give it to the API client + socket, fill the store switcher
  function apply(next: Session | null) {
    sessionRef.current = next;
    setSession(next);
    save(next);
    setApiSession(next && { accessToken: next.access_token, refreshToken: next.refresh_token, storeId: next.storeId }, {
      // Tokens renewed by the API client → remember the new ones
      onNewTokens: (tokens) => {
        const current = sessionRef.current;
        if (!current) return;
        const updated = { ...current, access_token: tokens.accessToken, refresh_token: tokens.refreshToken };
        sessionRef.current = updated;
        setSession(updated);
        save(updated);
      },
      // The session ended on the server (logged out elsewhere / expired) → log out here too
      onSessionEnded: () => apply(null),
    });
    if (next) showStoresInSwitcher(next);
    socket?.disconnect();
    if (next) socket?.connect();
  }

  // Page load: pick up the saved session
  useEffect(() => {
    apply(readSaved());
    setIsImpersonating(!!readSaved(ADMIN_KEY));
    setIsReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Store switcher: every request now goes to the new store, and all data is loaded again
  useEffect(
    () =>
      useWorkspaceStore.subscribe((state, previous) => {
        const current = sessionRef.current;
        if (!current || state.currentStoreId === previous.currentStoreId || state.currentStoreId === current.storeId) return;
        if (!current.stores.some((s) => s.tenant_id === state.currentStoreId)) return;
        apply({ ...current, storeId: state.currentStoreId });
        queryClient.resetQueries();
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // The socket is closed by the server when its token ran out: renew the token, then connect again
  useEffect(() => {
    const onDisconnect = (reason: string) => {
      if (reason === "io server disconnect" && sessionRef.current) {
        apiRequest("/auth/me") // renews the token if needed
          .then(() => socket?.connect())
          .catch(() => {});
      }
    };
    socket?.on("disconnect", onDisconnect);
    return () => {
      socket?.off("disconnect", onDisconnect);
    };
  }, []);

  const startSession = (data: LoginResponse) => {
    queryClient.clear(); // nothing from a previous login may show
    apply({ ...data, storeId: data.stores[0]?.tenant_id ?? "" });
  };

  const endSession = () => {
    apply(null);
    save(null, ADMIN_KEY);
    setIsImpersonating(false);
    queryClient.clear();
  };

  // "Log in as": keep my own session aside, then use theirs
  const impersonate = (data: LoginResponse) => {
    if (!isImpersonating) save(sessionRef.current, ADMIN_KEY);
    setIsImpersonating(true);
    startSession(data);
  };

  // Back to my own session
  const stopImpersonating = () => {
    const admin = readSaved(ADMIN_KEY);
    save(null, ADMIN_KEY);
    setIsImpersonating(false);
    queryClient.clear();
    apply(admin);
  };

  const baseUser = session ? toUser(session) : null;
  const user = baseUser && roleOverride ? { ...baseUser, accessRole: roleOverride } : baseUser;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isReady,
        startSession,
        endSession,
        setAccessRole: setRoleOverride,
        impersonate,
        stopImpersonating,
        isImpersonating,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
