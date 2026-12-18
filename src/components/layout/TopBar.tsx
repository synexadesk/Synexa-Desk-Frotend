"use client";

import React from "react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { usePathname } from "next/navigation";

export function TopBar() {
  const pathname = usePathname();

  const getPageTitle = () => {
    if (!pathname || pathname === "/" || pathname.startsWith("/tickets")) return "Tickets";
    if (pathname.startsWith("/comments")) return "Comments";
    if (pathname.startsWith("/captain")) return "Captain";
    if (pathname.startsWith("/ai-assistant")) return "AI Copilot";
    if (pathname.startsWith("/knowledge")) return "Knowledge Base";
    if (pathname.startsWith("/stores")) return "Shopify Store";
    if (pathname.startsWith("/team")) return "Team & Operations";
    if (pathname.startsWith("/analytics") || pathname.startsWith("/reports")) return "Reports";
    if (pathname.startsWith("/my-inbox")) return "My Inbox";
    if (pathname.startsWith("/calls")) return "Calls";
    if (pathname.startsWith("/contacts")) return "Contacts";
    if (pathname.startsWith("/companies")) return "Companies";
    if (pathname.startsWith("/campaigns")) return "Campaigns";
    if (pathname.startsWith("/help-center")) return "Help Center";
    if (pathname.startsWith("/settings")) return "Settings";
    if (pathname.startsWith("/profile")) return "Profile settings";
    if (pathname.startsWith("/super-admin")) return "Super Admin";
    return "Workspace";
  };

  return (
    <header className="h-7 w-full bg-theme-panel/95 backdrop-blur-md border-b border-theme-border-subtle z-30 px-3 flex items-center justify-between select-none flex-shrink-0 transition-colors">
      {/* Left: Compact workspace path & status */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-theme-text-muted">
          <span className="text-theme-text-primary font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            OmniDesk
          </span>
          <span className="text-theme-text-dim">/</span>
          <span className="text-theme-text-secondary truncate">{getPageTitle()}</span>
        </div>
      </div>

      {/* Right: Quick system info & Light/Dark toggle */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Realtime Live Sync Pill */}
        <div className="flex items-center gap-1 px-1.5 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono leading-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>LIVE</span>
        </div>

        <div className="h-3 w-[1px] bg-theme-border-subtle" />

        {/* Light / Dark Mode Toggle */}
        <ThemeToggle variant="compact" className="h-5 w-5 !rounded" />
      </div>
    </header>
  );
}

