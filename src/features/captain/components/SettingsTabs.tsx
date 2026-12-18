"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "Basic", href: "/captain/settings" },
  { label: "System", href: "/captain/settings/system" },
  { label: "Audience", href: "/captain/settings/audience" },
  { label: "Schedule", href: "/captain/settings/schedule" },
  { label: "Guardrails", href: "/captain/settings/guardrails" },
  { label: "Response guidelines", href: "/captain/settings/guidelines" },
];

// Tab bar at the top of every Settings page
export function SettingsTabs() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 border-b border-theme-border-subtle overflow-x-auto overflow-y-hidden">
      {TABS.map((tab) => {
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`px-3 py-2 text-[12.5px] whitespace-nowrap border-b-2 -mb-px ${
              isActive ? "border-zinc-900 dark:border-zinc-100 text-theme-text-primary font-semibold" : "border-transparent text-theme-text-muted hover:text-theme-text-primary"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
