"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_LOGIN, useLogin } from "./useAuthApi";

// The login form: its fields, and what happens on Sign in (the backend call is in useAuthApi.ts)
export function useAuthForm() {
  const router = useRouter();
  const login = useLogin();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [code, setCode] = useState<string>(""); // two-factor code
  const [needsCode, setNeedsCode] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fillDummy = () => {
    setEmail(DEMO_LOGIN.email);
    setPassword(DEMO_LOGIN.password);
    setError(null);
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setIsSuccess(false);

    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email address and password.");
      return;
    }

    if (needsCode && !/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }

    try {
      const result = await login.mutateAsync({ email: email.trim().toLowerCase(), password, code: needsCode ? code : undefined });
      if ("mfa_required" in result) {
        setNeedsCode(true); // the password was right: now ask for the code
        return;
      }
      setIsSuccess(true);
      setTimeout(() => router.push("/tickets"), 500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not log in. Please try again.");
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    code,
    setCode,
    needsCode,
    isLoading: login.isPending,
    isSuccess,
    error,
    setError,
    fillDummy,
    handleLogin,
  };
}
