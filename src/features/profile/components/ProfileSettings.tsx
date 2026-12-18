"use client";

import { useState } from "react";
import { ProfileTab } from "./ProfileTab";
import { PreferencesTab } from "./PreferencesTab";
import { SecurityTab } from "./SecurityTab";
import { NotificationsTab } from "./NotificationsTab";
import { AccessTokenTab } from "./AccessTokenTab";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "preferences", label: "Preferences" },
  { id: "security", label: "Password & security" },
  { id: "notifications", label: "Notifications" },
  { id: "token", label: "Access token" },
] as const;

type Tab = (typeof TABS)[number]["id"];

// Your own settings (every agent has their own), opened from the profile menu
export function ProfileSettings() {
  const [tab, setTab] = useState<Tab>("profile");

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center gap-2 px-4 h-12 border-b border-theme-border-subtle bg-theme-panel flex-shrink-0">
        <span className="material-symbols-outlined text-[18px] text-theme-text-muted">manage_accounts</span>
        <h1 className="text-[13.5px] font-semibold text-theme-text-primary">Profile settings</h1>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-5 space-y-4">
          <p className="text-[12.5px] text-theme-text-muted">Your personal settings. Only you can see and change them.</p>
          <nav className="flex gap-1 border-b border-theme-border-subtle overflow-x-auto overflow-y-hidden">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 text-[12.5px] whitespace-nowrap border-b-2 -mb-px cursor-pointer ${
                  tab === t.id ? "border-zinc-900 dark:border-zinc-100 font-semibold text-theme-text-primary" : "border-transparent text-theme-text-muted hover:text-theme-text-primary"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
          {tab === "profile" && <ProfileTab />}
          {tab === "preferences" && <PreferencesTab />}
          {tab === "security" && <SecurityTab />}
          {tab === "notifications" && <NotificationsTab />}
          {tab === "token" && <AccessTokenTab />}
        </div>
      </div>
    </div>
  );
}
