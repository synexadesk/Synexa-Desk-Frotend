"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";

interface ThemeToggleProps {
  variant?: "pill" | "button" | "compact";
  className?: string;
}

export function ThemeToggle({ variant = "compact", className = "" }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={`w-6 h-6 rounded bg-theme-subtle border border-theme-border-rim opacity-50 ${className}`}
      />
    );
  }

  const isDark = resolvedTheme === "dark" || theme === "dark";

  if (variant === "pill") {
    return (
      <button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className={`flex items-center gap-1 p-0.5 rounded-full bg-theme-card border border-theme-border-rim shadow-inner hover:border-theme-text-muted transition-all cursor-pointer ${className}`}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        type="button"
        aria-label="Toggle theme"
      >
        <div
          className={`flex items-center justify-center w-4 h-4 rounded-full transition-all ${
            !isDark
              ? "bg-amber-500 text-white shadow-sm"
              : "text-theme-text-dim hover:text-theme-text-muted"
          }`}
        >
          <span className="material-symbols-outlined text-[11px]">light_mode</span>
        </div>
        <div
          className={`flex items-center justify-center w-4 h-4 rounded-full transition-all ${
            isDark
              ? "bg-zinc-800 text-white shadow-sm"
              : "text-theme-text-dim hover:text-theme-text-muted"
          }`}
        >
          <span className="material-symbols-outlined text-[11px]">dark_mode</span>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`flex items-center justify-center w-6 h-6 rounded-md bg-theme-subtle hover:bg-theme-subtle-hover text-theme-text-primary transition-all border border-theme-border-rim cursor-pointer hover:border-theme-text-muted shadow-xs ${className}`}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      type="button"
      aria-label="Toggle light and dark mode"
    >
      <span
        className={`material-symbols-outlined text-[14px] transition-transform duration-200 ${
          isDark ? "text-amber-400 rotate-0" : "text-zinc-700 -rotate-12"
        }`}
      >
        {isDark ? "light_mode" : "dark_mode"}
      </span>
    </button>
  );
}

