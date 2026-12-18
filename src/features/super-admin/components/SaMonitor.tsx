"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import { useSaDiagnostics, useSaHealth } from "../hooks/useSuperAdmin";
import { SaCard, SaHeader, SaLoading, StatusBadge } from "./SuperAdminShell";

const TABS = [
  { id: "health", label: "Instance health" },
  { id: "diagnostics", label: "User diagnostics" },
  { id: "jobs", label: "Background jobs" },
] as const;

// Super Admin → Monitor (like Chatwoot): is everything working?
export function SaMonitor() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("health");

  return (
    <div>
      <SaHeader title="Monitor" description="Is everything working?" />
      <div className="px-6 flex gap-1 border-b border-theme-border-subtle">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-2 text-[12.5px] border-b-2 -mb-px cursor-pointer ${tab === t.id ? "border-zinc-900 dark:border-zinc-100 font-semibold text-theme-text-primary" : "border-transparent text-theme-text-muted"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="px-6 py-4">
        {tab === "health" && <InstanceHealth />}
        {tab === "diagnostics" && <UserDiagnostics />}
        {tab === "jobs" && (
          <SaCard title="Background jobs">
            <p className="text-[12.5px] text-theme-text-muted">
              There is no job queue yet: webhooks, replies and the email check run right away inside the API. When BullMQ + Redis are added, their dashboard shows up here
              (Chatwoot shows Sidekiq here).
            </p>
          </SaCard>
        )}
      </div>
    </div>
  );
}

function InstanceHealth() {
  const { data, isLoading, error } = useSaHealth();
  if (!data) return <SaLoading isLoading={isLoading} error={error} />;

  const rows = [
    ["API version", data.api.version],
    ["Node.js", data.api.node],
    ["Running for", `${Math.floor(data.api.uptime_seconds / 3600)}h ${Math.floor((data.api.uptime_seconds % 3600) / 60)}m`],
    ["Public address (webhooks)", data.api.public_url],
    ["Database", `${data.database.ok ? "✓ OK" : "✗ Down"} · ${data.database.latency_ms} ms · ${data.database.version}`],
    ["Live connections", `${data.realtime.agents} agents · ${data.realtime.widget_visitors} widget visitors`],
    ["Email check (IMAP)", data.email_check],
    [
      "Webhooks (last 24 hours)",
      Object.keys(data.webhooks_last_24h).length ? Object.entries(data.webhooks_last_24h).map(([status, count]) => `${count} ${status}`).join(" · ") : "none",
    ],
  ];

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <SaCard title="Instance">
        <dl className="divide-y divide-theme-border-subtle">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-3 py-2 text-[12.5px]">
              <dt className="w-44 flex-shrink-0 text-theme-text-muted">{label}</dt>
              <dd className="text-theme-text-primary break-all">{value}</dd>
            </div>
          ))}
        </dl>
      </SaCard>
      <SaCard title={`Database changes (${data.migrations.length})`}>
        <ul className="divide-y divide-theme-border-subtle">
          {data.migrations.map((m) => (
            <li key={m.name} className="flex gap-3 py-2 text-[12px]">
              <span className="font-mono text-theme-text-primary">{m.name}</span>
              <span className="ml-auto text-theme-text-dim">{formatDateTime(m.ran_at)}</span>
            </li>
          ))}
        </ul>
      </SaCard>
    </div>
  );
}

function UserDiagnostics() {
  const [typed, setTyped] = useState("");
  const [email, setEmail] = useState("");
  const { data, isLoading, error } = useSaDiagnostics(email);

  return (
    <div className="space-y-4">
      <SaCard title="Check one user">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setEmail(typed.trim().toLowerCase());
          }}
        >
          <Input type="email" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="their email" className="h-8 flex-1" />
          <Button type="submit" icon="stethoscope" disabled={!/\S+@\S+\.\S+/.test(typed)}>Check</Button>
        </form>
      </SaCard>
      {email && <SaLoading isLoading={isLoading} error={error} />}

      {data && (
        <div className="grid lg:grid-cols-2 gap-4">
          <SaCard title="Can they log in?">
            <ul className="space-y-1 text-[12.5px]">
              <li>{data.user.has_password ? "✓ Has a password" : "✗ No password yet (invite not accepted)"}</li>
              <li>{data.user.last_sign_in_at ? `✓ Last login ${formatRelativeTime(data.user.last_sign_in_at)}` : "✗ Never logged in"}</li>
              <li>{data.stores.some((s) => s.tenant_status === "active") ? "✓ Works in an active store" : "✗ Not in any active store"}</li>
              {data.user.is_super_admin && <li>★ Super admin</li>}
            </ul>
            <Link href={`/super-admin/users/${data.user.id}`} className="text-[12px] underline text-theme-text-primary">Open {data.user.name}</Link>
          </SaCard>
          <SaCard title={`Stores (${data.stores.length})`}>
            <ul className="divide-y divide-theme-border-subtle">
              {data.stores.map((s) => (
                <li key={s.member_id} className="flex items-center gap-2 py-1.5 text-[12.5px]">
                  {s.tenant_name} <StatusBadge status={s.tenant_status} />
                  <span className="ml-auto capitalize text-theme-text-muted">{s.role}</span>
                </li>
              ))}
            </ul>
          </SaCard>
          <div className="lg:col-span-2">
            <SaCard title="Sessions (newest first)">
              <ul className="divide-y divide-theme-border-subtle">
                {data.sessions.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-1.5 text-[12px]">
                    <span className={s.active ? "text-emerald-600 dark:text-emerald-400" : "text-theme-text-dim"}>{s.active ? "● active" : "○ ended"}</span>
                    <span className="truncate text-theme-text-secondary">{s.device ?? "unknown device"}</span>
                    <span className="ml-auto text-theme-text-dim">last used {formatRelativeTime(s.last_active_at)}</span>
                  </li>
                ))}
                {data.sessions.length === 0 && <li className="py-2 text-[12px] text-theme-text-dim">No sessions.</li>}
              </ul>
            </SaCard>
          </div>
        </div>
      )}
    </div>
  );
}
