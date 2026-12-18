"use client";

// Login ↔ backend. Every login / logout call goes through this file.
//   POST /auth/login            → tokens + the person + the stores they work in
//   POST /auth/logout           → closes this session on the server
//   POST /auth/signup           → a new store + its administrator
//   POST /auth/forgot-password  → emails a reset link
//   POST /auth/reset-password   → the link from that email
//   GET  /auth/invite · POST /auth/accept-invite   → the link from the invite email

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/providers/AuthProvider";

// ---------- What the backend sends ----------

export interface ApiUser {
  id: string;
  name: string;
  display_name: string | null;
  email: string;
  avatar_url: string | null;
  is_super_admin: boolean;
}

export interface ApiStore {
  tenant_id: string;
  tenant_name: string;
  member_id: string;
  role: "administrator" | "agent";
  permissions?: string[] | null; // the custom role's permissions; null = no custom role
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: ApiUser;
  stores: ApiStore[];
}

// The demo account from the backend's seed data (database/seeds)
export const DEMO_LOGIN = { email: "alex@abcfashion.pk", password: "password123" };

// ---------- Hooks ----------

/**
 * Log in: on success the session starts and the app opens.
 * With two-factor on, the first answer is { mfa_required: true }: send again with the app's code.
 */
export function useLogin() {
  const { startSession } = useAuth();
  return useMutation({
    mutationFn: (form: { email: string; password: string; code?: string }) =>
      apiRequest<LoginResponse | { mfa_required: true }>("/auth/login", { method: "POST", body: form }),
    onSuccess: (data) => {
      if ("access_token" in data) startSession(data);
    },
  });
}

/** Sign up: a new store with you as its administrator; you are logged in right away */
export function useSignup() {
  const { startSession } = useAuth();
  return useMutation({
    mutationFn: (form: { name: string; email: string; password: string; store_name: string }) =>
      apiRequest<LoginResponse>("/auth/signup", { method: "POST", body: form }),
    onSuccess: (data) => startSession(data),
  });
}

/** Forgot password: emails a reset link (the answer is the same whether the email exists or not) */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => apiRequest("/auth/forgot-password", { method: "POST", body: { email } }),
  });
}

/** The link from the reset email: choose a new password */
export function useResetPassword() {
  return useMutation({
    mutationFn: (form: { token: string; password: string }) => apiRequest("/auth/reset-password", { method: "POST", body: form }),
  });
}

/** The link from the invite email: who was invited, to which store */
export function useInvite(token: string) {
  return useQuery({
    queryKey: ["invite", token],
    enabled: !!token,
    retry: false,
    queryFn: () => apiRequest<{ email: string; name: string; store_name: string; has_password: boolean }>(`/auth/invite?token=${encodeURIComponent(token)}`),
  });
}

/** Accept the invite (set a password if needed): you are logged in right away */
export function useAcceptInvite() {
  const { startSession } = useAuth();
  return useMutation({
    mutationFn: (form: { token: string; password?: string; name?: string }) =>
      apiRequest<LoginResponse>("/auth/accept-invite", { method: "POST", body: form }),
    onSuccess: (data) => startSession(data),
  });
}

/** Log out: closes the session on the server, then here, then shows the login page */
export function useLogout() {
  const { endSession } = useAuth();
  const router = useRouter();
  return useMutation({
    mutationFn: () => apiRequest("/auth/logout", { method: "POST" }),
    onSettled: () => {
      endSession(); // even if the server could not be reached
      router.replace("/auth");
    },
  });
}
