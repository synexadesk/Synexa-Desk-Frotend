"use client";

import React from "react";
import Link from "next/link";
import { useAuthForm } from "../hooks/useAuthForm";

export function LoginForm() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    code,
    setCode,
    needsCode,
    isLoading,
    isSuccess,
    error,
    fillDummy,
    handleLogin,
  } = useAuthForm();

  return (
    <section className="w-full lg:w-[40%] xl:w-[38%] bg-surface-container-low flex items-center justify-center p-4 sm:p-6 lg:p-6 xl:p-8 relative shadow-2xl h-full lg:overflow-y-auto">
      {/* Backlit Glow Effect Behind Form Card */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-secondary-container/10" />

      {/* Centered Card Container */}
      <div className="w-full max-w-md mx-auto relative z-10 flex flex-col gap-4 xl:gap-5 my-auto">
        {/* Demo Credentials Hint Banner */}
        <div className="rounded-xl p-3 bg-surface-container flex items-start gap-2.5 shadow-sm border border-outline-variant/15">
          <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 shrink-0">
            info
          </span>
          <div className="flex-1">
            <span className="font-label-md text-label-md text-on-surface font-semibold block">
              Demo Environment
            </span>
            <span className="font-code-sm text-code-sm text-on-surface-variant block mt-0.5">
              Email: <span className="text-primary font-medium">alex@abcfashion.pk</span>
              <br />
              Password: <span className="text-primary font-medium">password123</span>
            </span>
          </div>
          <button
            onClick={fillDummy}
            type="button"
            className="px-2 py-0.5 rounded bg-surface-container-highest font-code-sm text-[11px] text-on-surface hover:text-primary transition-colors shrink-0 border border-outline-variant/20 hover:border-primary/40 cursor-pointer"
          >
            Auto-fill
          </button>
        </div>

        {/* Main Form Card */}
        <div className="bg-surface-container rounded-2xl p-6 sm:p-7 xl:p-8 shadow-xl flex flex-col gap-4 sm:gap-5 border border-outline-variant/15">
          {/* 1. Heading & 2. Supporting Text */}
          <div className="space-y-1.5">
            <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Welcome Back
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Login to your account
            </p>
          </div>

          {/* Alert Notification Banners */}
          {error && (
            <div className="rounded-lg p-3 bg-error-container text-on-error-container text-body-sm font-body-sm flex items-start gap-2.5 transition-all">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
              <span>{error}</span>
            </div>
          )}

          {isSuccess && (
            <div className="rounded-lg p-3 bg-surface-container-highest text-primary text-body-sm font-body-sm flex items-center gap-2.5 transition-all">
              <span className="material-symbols-outlined text-[18px] shrink-0 animate-spin">
                progress_activity
              </span>
              <span>Authentication successful! Redirecting to unified inbox...</span>
            </div>
          )}

          {/* Form Element */}
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            {/* 3. Email Input */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="email"
                className="font-label-md text-label-md text-on-surface flex items-center justify-between"
              >
                <span>Email</span>
                <span className="font-code-sm text-[11px] text-on-surface-variant">Work ID</span>
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-outline absolute left-3.5 pointer-events-none text-[20px]">
                  alternate_email
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@nexus.support"
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-md text-body-md pl-11 pr-4 py-3 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-surface-container transition-all"
                />
              </div>
            </div>

            {/* 4. Password Input */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="font-label-md text-label-md text-on-surface">
                  Password
                </label>
                <Link href="/auth/forgot-password" className="font-label-sm text-label-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-outline absolute left-3.5 pointer-events-none text-[20px]">
                  key
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-md text-body-md pl-11 pr-11 py-3 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-surface-container transition-all"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 p-1 text-outline hover:text-on-surface transition-colors focus:outline-none cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Two-factor: only after the password was right */}
            {needsCode && (
              <div className="flex flex-col gap-2">
                <label htmlFor="code" className="font-label-md text-label-md text-on-surface">
                  Code from your authenticator app
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-outline absolute left-3.5 pointer-events-none text-[20px]">shield_lock</span>
                  <input
                    id="code"
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="123456"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline font-code-sm tracking-[0.3em] pl-11 pr-4 py-3 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-surface-container transition-all"
                  />
                </div>
              </div>
            )}

            {/* 5. Login Button */}
            <button
              id="submit-btn"
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full py-3.5 px-6 rounded-lg bg-gradient-to-r from-primary-container to-secondary-container hover:from-primary hover:to-secondary-container text-on-primary-fixed font-headline-sm text-headline-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary-container/20 hover:shadow-primary-container/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <span>Verifying...</span>
                  <span className="material-symbols-outlined text-[20px] animate-spin">
                    progress_activity
                  </span>
                </>
              ) : isSuccess ? (
                <>
                  <span>Authorized</span>
                  <span className="material-symbols-outlined text-[20px]">check</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center font-body-sm text-body-sm text-on-surface-variant">
            New to OmniDesk?{" "}
            <Link href="/auth/signup" className="text-primary font-semibold hover:underline">
              Create an account
            </Link>
          </p>

          {/* Security Badging / Hardware Token Info */}
          <div className="pt-2 flex items-center justify-center gap-2 font-code-sm text-[11px] text-on-surface-variant">
            <span className="material-symbols-outlined text-[15px] text-tertiary">lock_reset</span>
            <span>256-bit Hardware Authenticated Session</span>
          </div>
        </div>
      </div>
    </section>
  );
}
