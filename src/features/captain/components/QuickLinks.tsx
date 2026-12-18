import Link from "next/link";

const LINKS = [
  { title: "Playground", description: "Test this assistant's replies", href: "/captain/playground", icon: "science" },
  { title: "Scenarios", description: "Teach it how to handle special cases", href: "/captain/scenarios", icon: "alt_route" },
  { title: "Settings", description: "Instructions, guardrails and schedule", href: "/captain/settings", icon: "settings" },
];

// Shortcuts at the bottom of the Overview
export function QuickLinks() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl bg-theme-card border border-theme-border-rim hover:bg-theme-subtle">
          <span className="material-symbols-outlined text-[20px] text-theme-text-muted">{link.icon}</span>
          <span>
            <span className="block text-[12.5px] font-semibold text-theme-text-primary">{link.title}</span>
            <span className="block text-[11px] text-theme-text-muted">{link.description}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
