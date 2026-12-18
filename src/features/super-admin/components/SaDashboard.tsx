"use client";

import { useSaDashboard } from "../hooks/useSuperAdmin";
import { SaCard, SaHeader, SaLoading } from "./SuperAdminShell";

// Super Admin → Dashboard: how big the installation is + new tickets per day (last 30 days)
export function SaDashboard() {
  const { data, isLoading, error } = useSaDashboard();

  const numbers = data
    ? [
        { label: "Accounts", value: data.accounts, icon: "domain" },
        { label: "Users", value: data.users, icon: "group" },
        { label: "Inboxes", value: data.inboxes, icon: "inbox" },
        { label: "Tickets", value: data.tickets, icon: "confirmation_number" },
      ]
    : [];
  const highest = Math.max(1, ...(data?.tickets_per_day.map((d) => d.tickets) ?? [0]));

  return (
    <div>
      <SaHeader title="Dashboard" description="The whole installation: every store together." />
      <SaLoading isLoading={isLoading} error={error} />
      {data && (
        <div className="px-6 pb-6 space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {numbers.map((n) => (
              <div key={n.label} className="bg-theme-card border border-theme-border-rim rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-[11.5px] text-theme-text-muted">
                  <span className="material-symbols-outlined text-[16px]">{n.icon}</span>
                  {n.label}
                </div>
                <p className="mt-1 text-[24px] font-bold text-theme-text-primary font-mono">{n.value.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <SaCard title="New tickets, last 30 days">
            <div className="h-40 flex items-end gap-1" role="img" aria-label="New tickets per day">
              {data.tickets_per_day.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center justify-end h-full" title={`${d.day}: ${d.tickets} tickets`}>
                  <div className="w-full rounded-t bg-zinc-800 dark:bg-zinc-300" style={{ height: `${(d.tickets / highest) * 100}%`, minHeight: d.tickets ? 3 : 1 }} />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[10.5px] text-theme-text-dim font-mono">
              <span>{data.tickets_per_day[0]?.day}</span>
              <span>{data.tickets_per_day.at(-1)?.day}</span>
            </div>
          </SaCard>
        </div>
      )}
    </div>
  );
}
