"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-theme-canvas text-theme-text-primary p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mb-4 shadow-xl">
        <span className="material-symbols-outlined text-[32px]">warning</span>
      </div>
      <h1 className="text-2xl font-bold tracking-tight mb-2">Something went wrong!</h1>
      <p className="text-theme-text-muted text-sm max-w-md mb-6">
        {error.message || "An unexpected error occurred in the application."}
      </p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold shadow-sm transition-all cursor-pointer"
        type="button"
      >
        Try again
      </button>
    </div>
  );
}
