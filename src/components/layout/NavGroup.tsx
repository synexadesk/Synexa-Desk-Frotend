"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

export interface NavChild {
  label: string;
  href: string;
  icon: string;
  adminOnly?: boolean;
  soon?: boolean; // not ready yet: a small "Soon" badge
}

interface NavGroupProps {
  label: string;
  href: string;
  icon: string;
  items: NavChild[];
  isExpanded: boolean; // sidebar is wide (hovered) → show labels
}

// A sidebar item with sub-tabs. Click it to open the sub-tabs below it, click again to close them.
export function NavGroup({ label, href, icon, items, isExpanded }: NavGroupProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const isInside = pathname?.startsWith(href) ?? false;
  const [isOpen, setIsOpen] = useState(isInside);

  // Open automatically when you land on one of its pages (e.g. from a link)
  useEffect(() => {
    if (isInside) setIsOpen(true);
  }, [isInside]);

  const visibleItems = items.filter((item) => !item.adminOnly || user?.accessRole === "admin");
  // e.g. an agent's "Settings" opens Macros, since Account settings is for administrators
  const firstPage = visibleItems.some((item) => item.href === href) ? href : visibleItems[0]?.href;

  const toggle = () => {
    if (isOpen) {
      setIsOpen(false);
    } else {
      setIsOpen(true);
      if (!isInside && firstPage) router.push(firstPage); // opening also shows the first sub-tab
    }
  };

  if (!visibleItems.length) return null; // nothing in it this person may open

  return (
    <div>
      {/* Parent: "Comments" */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        title={!isExpanded ? label : undefined}
        className={`flex items-center rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
          isInside ? "text-theme-text-primary font-semibold bg-theme-subtle" : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
        } ${isExpanded ? "w-full px-2.5 py-1.5 justify-between" : "w-9 h-9 mx-auto justify-center"}`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="material-symbols-outlined text-[18px] flex-shrink-0">{icon}</span>
          {isExpanded && <span className="truncate whitespace-nowrap">{label}</span>}
        </span>
        {isExpanded && (
          <span className="material-symbols-outlined text-[16px] text-theme-text-dim">{isOpen ? "expand_less" : "expand_more"}</span>
        )}
      </button>

      {/* Sub-tabs: only shown when open */}
      {isOpen && (
        <div className={isExpanded ? "ml-4 pl-2 mt-0.5 border-l border-theme-border-subtle space-y-0.5" : "mt-0.5 space-y-0.5"}>
          {visibleItems.map((item) => {
            // Exact match, or a sub-page (e.g. /captain/settings/system keeps "Settings" active).
            // The group's own page (e.g. /captain) only matches exactly.
            const isActive = pathname === item.href || (item.href !== href && !!pathname?.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                title={!isExpanded ? item.label : undefined}
                className={`flex items-center gap-2 rounded-lg text-[11.5px] transition-all ${
                  isActive
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold"
                    : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
                } ${isExpanded ? "px-2 py-1" : "w-8 h-8 mx-auto justify-center"}`}
              >
                <span className="material-symbols-outlined text-[15px] flex-shrink-0">{item.icon}</span>
                {isExpanded && <span className="truncate whitespace-nowrap">{item.label}</span>}
                {isExpanded && item.soon && (
                  <span className="ml-auto px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[9.5px] font-semibold flex-shrink-0">Soon</span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
