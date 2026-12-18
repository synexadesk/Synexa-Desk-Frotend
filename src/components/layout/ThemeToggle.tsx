"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-8 h-8 rounded bg-theme-subtle border border-theme-border-rim animate-pulse" />
    );
  }

  const isDark = (theme === "system" ? resolvedTheme : theme) === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="w-8 h-8 rounded flex items-center justify-center text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary transition-colors border border-transparent hover:border-theme-border-subtle cursor-pointer"
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      type="button"
      aria-label="Toggle theme"
    >
      <span className="material-symbols-outlined text-[19px] text-amber-500 dark:text-amber-400">
        {isDark ? "light_mode" : "dark_mode"}
      </span>
    </button>
  );
}
