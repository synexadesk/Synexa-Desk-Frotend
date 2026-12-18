"use client";

import { useState } from "react";
import type { AuditEntity, AuditLogQuery } from "@/types";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { formatDateTime } from "@/lib/format";
import { useCommentMeta } from "../../hooks/useComments";
import { useAuditLog } from "../../hooks/useRules";

const ENTITY_ICON: Record<AuditEntity, string> = {
  comment: "chat_bubble",
  rule: "rule",
  settings: "tune",
};

export function AuditLogPanel() {
  const [query, setQuery] = useState<AuditLogQuery>({});
  const { data: entries, isLoading, error, refetch } = useAuditLog(query);
  const { data: meta } = useCommentMeta();
  const hasFilters = !!(query.actorId || query.dateFrom || query.dateTo);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-0.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">User</span>
          <Select value={query.actorId ?? ""} onChange={(e) => setQuery((q) => ({ ...q, actorId: e.target.value || undefined }))} className="w-40">
            <option value="">All users</option>
            <option value="system_ai">AI Autopilot</option>
            {meta?.agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-0.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">From</span>
          <input
            type="date"
            value={query.dateFrom ?? ""}
            max={query.dateTo}
            onChange={(e) => setQuery((q) => ({ ...q, dateFrom: e.target.value || undefined }))}
            className="h-7 px-1.5 rounded-lg bg-theme-card text-[11px] text-theme-text-primary border border-theme-border-rim"
          />
        </label>
        <label className="space-y-0.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">To</span>
          <input
            type="date"
            value={query.dateTo ?? ""}
            min={query.dateFrom}
            onChange={(e) => setQuery((q) => ({ ...q, dateTo: e.target.value || undefined }))}
            className="h-7 px-1.5 rounded-lg bg-theme-card text-[11px] text-theme-text-primary border border-theme-border-rim"
          />
        </label>
        {hasFilters && (
          <button type="button" onClick={() => setQuery({})} className="h-7 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer">
            Clear
          </button>
        )}
      </div>

      <div className="rounded-xl border border-theme-border-subtle bg-theme-card overflow-hidden">
        {isLoading ? (
          <div className="p-3 space-y-2" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : error ? (
          <ErrorState error={error.message} onRetry={() => refetch()} />
        ) : !entries?.length ? (
          <EmptyState icon="history" title="No activity" message={hasFilters ? "No changes match these filters." : "Changes to rules, settings and comments will show up here."} />
        ) : (
          <ul className="divide-y divide-theme-border-subtle max-h-[480px] overflow-y-auto">
            {entries.map((e) => (
              <li key={e.id} className="flex gap-2.5 px-3 py-2">
                <span className="w-6 h-6 rounded-md bg-theme-subtle border border-theme-border-subtle flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[13px] text-theme-text-muted">{ENTITY_ICON[e.entity]}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] text-theme-text-primary break-words select-text">{e.summary}</p>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-theme-text-dim flex-wrap">
                    <span className="font-semibold text-theme-text-secondary">{e.actor.name}</span>
                    <span
                      className={`px-1 rounded text-[9.5px] font-semibold uppercase ${
                        e.actor.role === "admin"
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : e.actor.role === "system"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "bg-theme-subtle text-theme-text-muted"
                      }`}
                    >
                      {e.actor.role === "system" ? "AI" : e.actor.role}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={e.createdAt} className="font-mono">
                      {formatDateTime(e.createdAt)}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{e.action}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
