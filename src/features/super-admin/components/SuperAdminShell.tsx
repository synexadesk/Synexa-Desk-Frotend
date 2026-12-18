"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

// The Super Admin sidebar, like Chatwoot's /super_admin: Dashboard · Manage · Instance
const NAV = [
  { group: null, items: [{ href: "/super-admin", label: "Dashboard", icon: "dashboard" }] },
  {
    group: "Manage",
    items: [
      { href: "/super-admin/accounts", label: "Accounts", icon: "domain" },
      { href: "/super-admin/users", label: "Users", icon: "group" },
      { href: "/super-admin/agent-bots", label: "Agent Bots", icon: "smart_toy" },
      { href: "/super-admin/platform-apps", label: "Platform Apps", icon: "apps" },
      { href: "/super-admin/banners", label: "Platform Banners", icon: "campaign" },
    ],
  },
  {
    group: "Instance",
    items: [
      { href: "/super-admin/settings", label: "Settings", icon: "settings" },
      { href: "/super-admin/monitor", label: "Monitor", icon: "monitor_heart" },
    ],
  },
];

// Wraps every Super Admin page. Only super admins (users.is_super_admin) get in.
export function SuperAdminShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user?.isSuperAdmin) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8">
        <span className="material-symbols-outlined text-[32px] text-theme-text-dim">lock</span>
        <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">Only super admins can open this</p>
      </div>
    );
  }

  const isActive = (href: string) => (href === "/super-admin" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="h-full flex min-h-0">
      <nav className="w-52 flex-shrink-0 border-r border-theme-border-subtle bg-theme-panel p-2 overflow-y-auto" aria-label="Super Admin">
        <p className="px-2 pt-1 pb-2 flex items-center gap-1.5 text-[12px] font-bold text-theme-text-primary">
          <span className="material-symbols-outlined text-[17px]">castle</span> Super Admin
        </p>
        {NAV.map((section, i) => (
          <div key={i} className="mb-2">
            {section.group && <p className="px-2 pt-2 pb-1 text-[9.5px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">{section.group}</p>}
            {section.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] ${
                  isActive(item.href) ? "bg-theme-selected text-theme-text-primary font-semibold" : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="flex-1 min-w-0 overflow-y-auto">{children}</div>
    </div>
  );
}

// ---------- small pieces the Super Admin pages share ----------

/** Page title + optional buttons */
export function SaHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 px-6 pt-5 pb-3">
      <div className="flex-1 min-w-0">
        <h1 className="text-[17px] font-bold text-theme-text-primary">{title}</h1>
        {description && <p className="text-[12.5px] text-theme-text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

/** A white box with an optional title */
export function SaCard({ title, children, actions }: { title?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="bg-theme-card border border-theme-border-rim rounded-xl p-4 space-y-3">
      {(title || actions) && (
        <div className="flex items-center gap-2">
          {title && <h2 className="text-[13px] font-semibold text-theme-text-primary">{title}</h2>}
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

const STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  suspended: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  deletion_requested: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

/** "Active" / "Suspended" / "Marked for deletion" */
export function StatusBadge({ status }: { status: string }) {
  const label = status === "deletion_requested" ? "Marked for deletion" : status.charAt(0).toUpperCase() + status.slice(1);
  return <span className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${STATUS_COLORS[status] ?? STATUS_COLORS.active}`}>{label}</span>;
}

/** "Loading…" / the error / nothing */
export function SaLoading({ isLoading, error }: { isLoading: boolean; error?: unknown }) {
  if (isLoading) return <p className="px-6 py-4 text-[12px] text-theme-text-dim">Loading…</p>;
  if (error) return <p className="px-6 py-4 text-[12px] text-rose-600 dark:text-rose-400">{error instanceof Error ? error.message : "Could not load"}</p>;
  return null;
}
