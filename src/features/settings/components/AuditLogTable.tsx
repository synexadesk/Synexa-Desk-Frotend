"use client";

import { useState } from "react";
import { SearchInput } from "@/components/common/SearchInput";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useAuditLogs } from "../hooks/useAuditLogs";

const PAGE_SIZE = 25;

// Audit logs: who changed what in Settings, newest first
export function AuditLogTable() {
  const { logs: auditLogs } = useAuditLogs(); // from the backend (newest first)
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const q = search.trim().toLowerCase();
  const shown = auditLogs.filter((l) => !q || `${l.actor} ${l.action}`.toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const pageItems = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-3">
      <SearchInput
        value={search}
        onChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        placeholder="Search logs..."
      />
      <table className="w-full text-[12.5px] rounded-xl overflow-hidden border border-theme-border-rim bg-theme-card">
        <thead className="text-left text-[11px] uppercase tracking-wider text-theme-text-muted bg-theme-cardalt">
          <tr>
            <th className="px-3 py-2 font-semibold w-40">User</th>
            <th className="px-3 py-2 font-semibold">Action</th>
            <th className="px-3 py-2 font-semibold w-32">When</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-theme-border-subtle">
          {pageItems.map((log) => (
            <tr key={log.id}>
              <td className="px-3 py-2 font-semibold text-theme-text-primary">{log.actor}</td>
              <td className="px-3 py-2 text-theme-text-secondary">{log.action}</td>
              <td className="px-3 py-2 text-theme-text-muted" title={log.createdAt}>
                <TimeAgo date={log.createdAt} />
              </td>
            </tr>
          ))}
          {pageItems.length === 0 && (
            <tr>
              <td colSpan={3} className="px-3 py-6 text-center text-theme-text-dim">
                No logs found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {pages > 1 && (
        <div className="flex items-center justify-end gap-2 text-[12px] text-theme-text-muted">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="w-7 h-7 rounded-lg border border-theme-border-rim disabled:opacity-40 cursor-pointer">
            ‹
          </button>
          {page} / {pages}
          <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)} className="w-7 h-7 rounded-lg border border-theme-border-rim disabled:opacity-40 cursor-pointer">
            ›
          </button>
        </div>
      )}
    </div>
  );
}
