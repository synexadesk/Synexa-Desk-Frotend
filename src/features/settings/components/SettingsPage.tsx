"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { AGENT_SETTINGS_PAGES, COMING_SOON_SETTINGS_PAGES } from "../constants";

// Layout of every Settings page: title bar, then the content in a centered column.
// An agent who opens an administrator page (e.g. from a link) sees a short note instead of the page.
export function SettingsPage({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const { user } = useAuth();
  const isPage = (page: string) => pathname === page || pathname.startsWith(page + "/");
  const allowed = user?.accessRole === "admin" || AGENT_SETTINGS_PAGES.some(isPage);
  const comingSoon = COMING_SOON_SETTINGS_PAGES.some(isPage);

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center gap-2 px-4 h-12 border-b border-theme-border-subtle bg-theme-panel flex-shrink-0">
        <span className="material-symbols-outlined text-[18px] text-theme-text-muted">settings</span>
        <span className="text-[13.5px] text-theme-text-muted">Settings</span>
        <span className="text-theme-text-dim">/</span>
        <h1 className="text-[13.5px] font-semibold text-theme-text-primary">{title}</h1>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-5 space-y-4">
          {allowed && comingSoon ? (
            <div className="flex flex-col items-center text-center gap-2 py-16 text-theme-text-muted">
              <span className="material-symbols-outlined text-[28px] text-amber-500">schedule</span>
              <p className="text-[13px] font-semibold text-theme-text-primary">Coming soon</p>
              <p className="text-[12px] max-w-md">{description} This part is not ready yet.</p>
            </div>
          ) : allowed ? (
            <>
              <p className="text-[12.5px] text-theme-text-muted">{description}</p>
              {children}
            </>
          ) : (
            <div className="flex flex-col items-center text-center gap-2 py-16 text-theme-text-muted">
              <span className="material-symbols-outlined text-[28px]">lock</span>
              <p className="text-[13px] font-semibold text-theme-text-primary">Only administrators can open this page</p>
              <p className="text-[12px]">Ask an administrator of your store if something here needs to change.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
