"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-theme-canvas text-theme-text-primary p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-theme-card border border-theme-border-rim flex items-center justify-center text-theme-text-muted mb-4 shadow-xl">
        <span className="material-symbols-outlined text-[32px]">travel_explore</span>
      </div>
      <h1 className="text-2xl font-bold tracking-tight mb-2">404 - Page Not Found</h1>
      <p className="text-theme-text-muted text-sm max-w-md mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/tickets"
        className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold shadow-sm transition-all"
      >
        Return to Tickets
      </Link>
    </div>
  );
}
