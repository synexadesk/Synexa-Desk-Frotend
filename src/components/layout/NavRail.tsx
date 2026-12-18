"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTickets } from "@/features/tickets/hooks/useTickets";
import { NavGroup, NavChild } from "./NavGroup";
import { StoreSwitcher } from "./StoreSwitcher";
import { useUnreadCount } from "@/features/my-inbox/hooks/useNotifications";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { ProfileMenu } from "@/features/profile/components";
import { canOpen, useAuth } from "@/providers/AuthProvider";
import { AGENT_SETTINGS_PAGES, COMING_SOON_SETTINGS_PAGES } from "@/features/settings/constants";
import { useLabels } from "@/features/settings/hooks/useLabels";
import { useTicketStore } from "@/features/tickets/hooks/useTicketStore";

interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string | number;
  badgeType?: "danger" | "neutral" | "primary";
  children?: NavChild[]; // sub-tabs that open under this item
  area?: Parameters<typeof canOpen>[1]; // shown only to people who may open it (Reports, Captain, Contacts)
}

const COMMENT_TABS: NavChild[] = [
  { label: "All Comments", href: "/comments", icon: "list" },
  { label: "Status Guide", href: "/comments/status-guide", icon: "help" },
  { label: "Rules", href: "/comments/rules", icon: "rule", adminOnly: true },
  { label: "Analytics", href: "/comments/analytics", icon: "monitoring" },
];

// Same 8 tabs as Chatwoot Captain. The assistant is picked in each page's header.
const CAPTAIN_TABS: NavChild[] = [
  { label: "Overview", href: "/captain", icon: "monitoring" },
  { label: "FAQs", href: "/captain/faqs", icon: "quiz" },
  { label: "Documents", href: "/captain/documents", icon: "description" },
  { label: "Scenarios", href: "/captain/scenarios", icon: "alt_route" },
  { label: "Playground", href: "/captain/playground", icon: "science" },
  { label: "Inboxes", href: "/captain/inboxes", icon: "inbox" },
  { label: "Tools", href: "/captain/tools", icon: "build" },
  { label: "Settings", href: "/captain/settings", icon: "settings" },
];

// Same child tabs as Chatwoot's Settings (Bots and Billing left out on purpose).
// Agents only see the pages in AGENT_SETTINGS_PAGES; pages in COMING_SOON_SETTINGS_PAGES get a "Soon" badge (see the `.map` below the list).
const SETTINGS_TABS: NavChild[] = (
  [
  { label: "Account settings", href: "/settings", icon: "tune" },
  { label: "Agents", href: "/settings/agents", icon: "person" },
  { label: "Teams", href: "/settings/teams", icon: "groups" },
  { label: "Agent assignment", href: "/settings/agent-assignment", icon: "assignment_ind" },
  { label: "Inboxes", href: "/settings/inboxes", icon: "inbox" },
  { label: "Templates", href: "/settings/templates", icon: "description" },
  { label: "Labels", href: "/settings/labels", icon: "sell" },
  { label: "Custom attributes", href: "/settings/custom-attributes", icon: "data_object" },
  { label: "Automation", href: "/settings/automation", icon: "bolt" },
  { label: "Macros", href: "/settings/macros", icon: "playlist_play" },
  { label: "Canned responses", href: "/settings/canned-responses", icon: "quickreply" },
  { label: "Integrations", href: "/settings/integrations", icon: "extension" },
  { label: "Data", href: "/settings/data", icon: "upload_file" },
  { label: "Audit logs", href: "/settings/audit-logs", icon: "history" },
  { label: "Custom roles", href: "/settings/custom-roles", icon: "admin_panel_settings" },
  { label: "SLA", href: "/settings/sla", icon: "timer" },
  { label: "Conversation workflow", href: "/settings/conversation-workflow", icon: "rule" },
  { label: "Security", href: "/settings/security", icon: "shield_lock" },
  ] as NavChild[]
).map((tab) => ({ ...tab, adminOnly: !AGENT_SETTINGS_PAGES.includes(tab.href), soon: COMING_SOON_SETTINGS_PAGES.includes(tab.href) }));

const CONTACT_TABS: NavChild[] = [
  { label: "All contacts", href: "/contacts", icon: "contacts" },
  { label: "Active", href: "/contacts/active", icon: "radio_button_checked" },
  { label: "Segments", href: "/contacts/segments", icon: "filter_alt" },
  { label: "Tagged with", href: "/contacts/tagged", icon: "sell" },
];

const REPORT_TABS: NavChild[] = [
  { label: "Overview", href: "/reports", icon: "dashboard" },
  { label: "Conversations", href: "/reports/conversations", icon: "forum" },
  { label: "Agents", href: "/reports/agents", icon: "person" },
  { label: "Labels", href: "/reports/labels", icon: "sell" },
  { label: "Inbox", href: "/reports/inbox", icon: "inbox" },
  { label: "Team", href: "/reports/team", icon: "groups" },
  { label: "CSAT", href: "/reports/csat", icon: "sentiment_satisfied" },
  { label: "SLA", href: "/reports/sla", icon: "timer" },
  { label: "Bot", href: "/reports/bot", icon: "smart_toy" },
  { label: "KPIs", href: "/reports/kpis", icon: "speed" },
];

const CAMPAIGN_TABS: NavChild[] = [
  { label: "Live chat", href: "/campaigns", icon: "chat" },
  { label: "SMS", href: "/campaigns/sms", icon: "sms" },
  { label: "WhatsApp", href: "/campaigns/whatsapp", icon: "call" },
];

const HELP_CENTER_TABS: NavChild[] = [
  { label: "Articles", href: "/help-center", icon: "article" },
  { label: "Categories", href: "/help-center/categories", icon: "category" },
  { label: "Locales", href: "/help-center/locales", icon: "translate" },
  { label: "Settings", href: "/help-center/settings", icon: "settings" },
];

// Same order as Chatwoot's sidebar (Tickets instead of Conversations)
const NAV_ITEMS: NavItem[] = [
  { label: "My Inbox", href: "/my-inbox", icon: "notifications", badgeType: "danger" },
  { label: "Tickets", href: "/tickets", icon: "confirmation_number", badgeType: "danger" },
  { label: "Captain", href: "/captain", icon: "smart_toy", area: "captain", children: CAPTAIN_TABS },
  { label: "Calls", href: "/calls", icon: "call" },
  { label: "Comments", href: "/comments", icon: "forum", children: COMMENT_TABS },
  { label: "Contacts", href: "/contacts", icon: "contacts", area: "contacts", children: CONTACT_TABS },
  { label: "Companies", href: "/companies", icon: "domain", area: "contacts" },
  { label: "Reports", href: "/reports", icon: "bar_chart", area: "reports", children: REPORT_TABS },
  { label: "Campaigns", href: "/campaigns", icon: "campaign", children: CAMPAIGN_TABS },
  { label: "Help Center", href: "/help-center", icon: "menu_book", children: HELP_CENTER_TABS },
  { label: "Settings", href: "/settings", icon: "settings", children: SETTINGS_TABS },
];

// Settings → Labels → "Show in sidebar": those labels under Tickets. A click shows only the tickets with that label.
function SidebarLabels() {
  const router = useRouter();
  const pathname = usePathname();
  const labels = useLabels().labels.filter((l) => l.showInSidebar);
  const { activeLabel, setLabel } = useTicketStore();
  if (!labels.length) return null;

  const pick = (title: string) => {
    setLabel(activeLabel === title ? "" : title); // a second click shows all tickets again
    if (!pathname?.startsWith("/tickets")) router.push("/tickets");
  };

  return (
    <div className="ml-4 pl-2 mt-0.5 mb-1 border-l border-theme-border-subtle space-y-0.5">
      {labels.map((label) => (
        <button
          key={label.id}
          type="button"
          onClick={() => pick(label.title)}
          className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg text-[11.5px] cursor-pointer ${
            activeLabel === label.title ? "bg-theme-subtle text-theme-text-primary font-semibold" : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
          }`}
        >
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: label.color }} />
          <span className="truncate whitespace-nowrap">{label.title}</span>
        </button>
      ))}
    </div>
  );
}

export function NavRail() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const unread = useUnreadCount();
  const storeName = useWorkspaceStore((s) => s.stores.find((x) => x.id === s.currentStoreId)?.name);

  // Expand while the mouse is over the sidebar or one of its menus. Checked on every move because
  // a menu that closes under the cursor never fires "mouse leave", which kept the sidebar open.
  useEffect(() => {
    const onMove = (e: MouseEvent) => setIsHovered(!!asideRef.current?.contains(e.target as Node));
    document.addEventListener("mousemove", onMove);
    return () => document.removeEventListener("mousemove", onMove);
  }, []);
  const openTickets = useTickets().tickets.filter((t) => t.status === "new" || t.status === "open").length;
  const { user } = useAuth();
  const navItems = NAV_ITEMS.filter((item) => !item.area || canOpen(user, item.area));

  return (
    <aside
      ref={asideRef}
      onMouseLeave={() => setIsHovered(false)}
      className={`fixed left-0 top-0 h-screen bg-theme-sidebar border-r border-theme-border-subtle flex flex-col justify-between z-50 select-none transition-all duration-300 ease-in-out ${
        isHovered
          ? "w-60 shadow-2xl shadow-black/40"
          : "w-16 shadow-sm"
      }`}
    >
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Brand Header */}
        <div className="h-11 border-b border-theme-border-subtle flex items-center px-2.5 gap-2.5 flex-shrink-0">
          <div className="w-7.5 h-7.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center flex-shrink-0 text-white dark:text-zinc-900 font-bold shadow-xs">
            <span className="material-symbols-outlined text-[17px]">layers</span>
          </div>

          <div
            className={`min-w-0 transition-all duration-200 ${
              isHovered
                ? "opacity-100 w-auto pointer-events-auto"
                : "opacity-0 w-0 overflow-hidden pointer-events-none"
            }`}
          >
            <div className="text-[13px] text-theme-text-primary tracking-tight font-bold truncate leading-tight">
              OmniDesk
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
              <span className="text-[10.5px] text-theme-text-muted font-medium">
                {storeName}
              </span>
              <span className="px-1 py-0.1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[8.5px] rounded font-bold border border-emerald-500/20">
                LIVE
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-1.5 space-y-0.5 min-h-0">
          {navItems.map((item) => {
            if (item.children) {
              return (
                <NavGroup
                  key={item.label}
                  label={item.label}
                  href={item.href}
                  icon={item.icon}
                  items={item.children}
                  isExpanded={isHovered}
                />
              );
            }

            const isActive =
              pathname === item.href ||
              (item.href === "/tickets" && (pathname === "/" || pathname?.startsWith("/tickets")));
            const badge = item.href === "/tickets" ? openTickets || undefined : item.href === "/my-inbox" ? unread || undefined : item.badge;

            const link = (
              <Link
                key={item.label}
                href={item.href}
                title={!isHovered ? item.label : undefined}
                className={`flex items-center rounded-lg text-[12px] font-medium transition-all group relative ${
                  isActive
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold shadow-xs"
                    : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
                } ${isHovered ? "px-2.5 py-1.5 justify-between" : "w-9 h-9 mx-auto justify-center"}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[18px] flex-shrink-0 ${
                      item.icon === "smart_toy" && !isActive
                        ? "text-emerald-600 dark:text-emerald-400"
                        : ""
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span
                    className={`truncate whitespace-nowrap transition-all duration-200 ${
                      isHovered
                        ? "opacity-100 w-auto"
                        : "opacity-0 w-0 overflow-hidden hidden"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>

                {/* Badge */}
                {badge !== undefined && isHovered && (
                  <div className="transition-opacity duration-200 flex-shrink-0">
                    {item.badgeType === "danger" && (
                      <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-500 dark:text-rose-300 font-mono text-[9.5px] font-semibold">
                        {badge}
                      </span>
                    )}
                    {item.badgeType === "primary" && (
                      <span className="px-1.5 py-0.2 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-mono text-[9.5px] font-semibold">
                        {badge}
                      </span>
                    )}
                    {item.badgeType === "neutral" && (
                      <span className="px-1.5 py-0.2 rounded bg-theme-subtle text-theme-text-muted font-mono text-[9.5px] border border-theme-border-subtle">
                        {badge}
                      </span>
                    )}
                  </div>
                )}

                {/* Unread indicator dot when collapsed */}
                {badge !== undefined && !isHovered && item.badgeType === "danger" && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500 shadow-xs" />
                )}
              </Link>
            );
            if (item.href !== "/tickets" || !isHovered) return link;
            // Under Tickets: the labels marked "Show in sidebar" (Settings → Labels)
            return (
              <React.Fragment key={item.label}>
                {link}
                <SidebarLabels />
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Bottom: store switcher + your profile menu (popups open to the right) */}
      <div className="p-1.5 border-t border-theme-border-subtle bg-theme-panel space-y-1 transition-colors flex-shrink-0">
        <StoreSwitcher isExpanded={isHovered} />
        <ProfileMenu isExpanded={isHovered} />
      </div>
    </aside>
  );
}
