"use client";

import React from "react";
import { PlatformHero } from "./PlatformHero";
import { LoginForm } from "./LoginForm";

// The login screen layout. The right side is the login form, or another form (sign up, reset password…).
export function AuthScreen({ children }: { children?: React.ReactNode }) {
  return (
    <div className="w-full min-h-screen lg:h-screen lg:max-h-screen bg-background font-body-md text-body-md text-on-surface antialiased overflow-x-hidden lg:overflow-hidden">
      <div className="flex flex-col w-full min-h-screen lg:h-full relative overflow-hidden bg-surface text-on-surface select-none">
        {/* Subtle Ambient Glow Orbs */}
        <div className="pointer-events-none absolute -top-40 -left-40 w-[640px] h-[640px] bg-primary/10 rounded-full blur-[140px]" />
        <div className="pointer-events-none absolute top-1/2 left-1/3 -translate-y-1/2 w-[520px] h-[520px] bg-secondary-container/15 rounded-full blur-[160px]" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 w-[580px] h-[580px] bg-tertiary-container/10 rounded-full blur-[150px]" />

        {/* Main Viewport Container: Split Screen */}
        <div className="w-full flex-1 flex flex-col lg:flex-row items-stretch relative z-10 lg:h-full lg:overflow-hidden">
          <PlatformHero />
          {children ?? <LoginForm />}
        </div>
      </div>
    </div>
  );
}
