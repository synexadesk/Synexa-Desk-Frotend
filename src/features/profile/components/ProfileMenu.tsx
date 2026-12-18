"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/providers/AuthProvider";
import { useLogout } from "@/features/auth/hooks/useAuthApi";
import { useMe, useProfile } from "../hooks/useProfile";
import { UserAvatar } from "./UserAvatar";
import { AvailabilitySection } from "./AvailabilitySection";
import { KeyboardShortcutsModal } from "./KeyboardShortcutsModal";
import { SupportDialog } from "./SupportDialog";
import { ChangelogDialog } from "./ChangelogDialog";

const DOCS_URL = "https://github.com/Ahmed-Abbasi-Official/Shopiify-Management#readme";
const FONT_ZOOM = { small: "0.92", default: "1", large: "1.08" };
const itemClass = "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] text-left text-theme-text-primary hover:bg-theme-subtle cursor-pointer";

// Your avatar at the bottom of the sidebar. Click it to open the profile menu (like Chatwoot).
export function ProfileMenu({ isExpanded }: { isExpanded: boolean }) {
  const router = useRouter();
  const { user } = useAuth();
  const logout = useLogout(); // features/auth/hooks/useAuthApi.ts
  const { theme, setTheme } = useTheme();
  const { me } = useMe();
  const { fontSize } = useProfile().profile;
  const [isOpen, setIsOpen] = useState(false);
  const [showAppearance, setShowAppearance] = useState(false);
  const [dialog, setDialog] = useState<"shortcuts" | "support" | "changelog" | null>(null);

  // Font size from Profile settings → Preferences makes the page content smaller or bigger
  useEffect(() => {
    document.documentElement.style.setProperty("--app-zoom", FONT_ZOOM[fontSize]);
  }, [fontSize]);

  // "?" opens the keyboard shortcuts (not while typing in a field)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
      if (e.key === "?" && !typing) setDialog("shortcuts");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!me) return null;
  const name = me.displayName || me.name;

  const open = (d: typeof dialog) => {
    setIsOpen(false);
    setDialog(d);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={!isExpanded ? `${name} (${me.availability})` : "Open profile menu"}
        aria-label="Profile menu"
        className={`flex items-center rounded-lg hover:bg-theme-subtle transition-colors cursor-pointer ${isExpanded ? "w-full px-2 py-1 justify-between" : "w-9 h-9 mx-auto justify-center"}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <UserAvatar name={name} avatarUrl={me.avatarUrl} status={me.availability} />
          {isExpanded && (
            <span className="min-w-0 text-left whitespace-nowrap">
              <span className="block text-[11.5px] text-theme-text-primary font-bold truncate leading-tight">{name}</span>
              <span className="block text-[10px] text-theme-text-muted truncate leading-tight capitalize">{me.role}</span>
            </span>
          )}
        </span>
        {isExpanded && <span className="material-symbols-outlined text-[16px] text-theme-text-muted">{isOpen ? "expand_less" : "expand_more"}</span>}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute left-full bottom-0 ml-2 z-50 w-72 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl overflow-hidden" role="menu">
            {/* Who you are */}
            <div className="flex items-center gap-2.5 p-3 border-b border-theme-border-subtle">
              <UserAvatar name={name} avatarUrl={me.avatarUrl} status={me.availability} size={36} />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-theme-text-primary truncate">{name}</p>
                <p className="text-[11px] text-theme-text-muted truncate">{me.email}</p>
              </div>
            </div>

            <AvailabilitySection />

            <div className="p-1">
              <button type="button" onClick={() => open("support")} className={itemClass}>
                <span className="material-symbols-outlined text-[17px]">support</span> Contact support
              </button>
              <button type="button" onClick={() => open("shortcuts")} className={itemClass}>
                <span className="material-symbols-outlined text-[17px]">keyboard</span> Keyboard shortcuts
                <kbd className="ml-auto px-1.5 rounded border border-theme-border-rim font-mono text-[10px] text-theme-text-muted">?</kbd>
              </button>
              <Link href="/profile" onClick={() => setIsOpen(false)} className={itemClass}>
                <span className="material-symbols-outlined text-[17px]">manage_accounts</span> Profile settings
              </Link>

              <button type="button" onClick={() => setShowAppearance(!showAppearance)} className={itemClass} aria-expanded={showAppearance}>
                <span className="material-symbols-outlined text-[17px]">palette</span> Appearance
                <span className="ml-auto text-[11px] text-theme-text-muted capitalize">{theme}</span>
              </button>
              {showAppearance && (
                <div className="grid grid-cols-3 gap-1 px-2 pb-1">
                  {(["light", "dark", "system"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTheme(t)}
                      className={`h-7 rounded-lg text-[11.5px] capitalize cursor-pointer ${theme === t ? "bg-theme-selected font-semibold text-theme-text-primary" : "text-theme-text-muted hover:bg-theme-subtle"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              <a href={DOCS_URL} target="_blank" rel="noreferrer" onClick={() => setIsOpen(false)} className={itemClass}>
                <span className="material-symbols-outlined text-[17px]">menu_book</span> Docs
                <span className="material-symbols-outlined text-[14px] ml-auto text-theme-text-dim">open_in_new</span>
              </a>
              <button type="button" onClick={() => open("changelog")} className={itemClass}>
                <span className="material-symbols-outlined text-[17px]">campaign</span> Changelog
              </button>
              {user?.isSuperAdmin && (
                <Link href="/super-admin" onClick={() => setIsOpen(false)} className={itemClass}>
                  <span className="material-symbols-outlined text-[17px]">castle</span> Super Admin console
                </Link>
              )}
            </div>

            <div className="p-1 border-t border-theme-border-subtle">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  logout.mutate(); // closes the session, then shows the login page
                }}
                className={`${itemClass} text-rose-600 dark:text-rose-400`}
              >
                <span className="material-symbols-outlined text-[17px]">logout</span> Log out
              </button>
            </div>
          </div>
        </>
      )}

      <KeyboardShortcutsModal open={dialog === "shortcuts"} onClose={() => setDialog(null)} />
      {dialog === "support" && <SupportDialog onClose={() => setDialog(null)} />}
      {dialog === "changelog" && <ChangelogDialog onClose={() => setDialog(null)} />}
    </div>
  );
}
