"use client";

import { useState } from "react";
import Link from "next/link";
import { SearchInput } from "@/components/common/SearchInput";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { MOCK_CALLS, type Call } from "../mockData";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "missed", label: "Missed" },
  { id: "incoming", label: "Incoming" },
  { id: "outgoing", label: "Outgoing" },
] as const;

const icon = (c: Call) => (c.status === "missed" ? "call_missed" : c.direction === "incoming" ? "call_received" : "call_made");
const length = (sec: number) => (sec ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}` : "—");

// Calls: voice calls from inboxes that support calling (WhatsApp calling here). Click a call for its transcript.
export function CallLog() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const q = search.trim().toLowerCase();
  const calls = MOCK_CALLS.filter((c) => (filter === "all" ? true : filter === "missed" ? c.status === "missed" : c.direction === filter)).filter((c) => !q || `${c.contactName} ${c.agent}`.toLowerCase().includes(q));

  return (
    <div className="space-y-3">
      <p className="p-2.5 rounded-lg bg-theme-cardalt border border-theme-border-subtle text-[11.5px] text-theme-text-muted">
        Demo calls. Real calls need a voice-capable inbox (WhatsApp calling or a phone number); each call also shows in its ticket.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1 p-0.5 rounded-lg bg-theme-card border border-theme-border-subtle" role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`px-2.5 h-7 rounded text-[12px] cursor-pointer ${filter === f.id ? "bg-theme-subtle font-semibold text-theme-text-primary" : "text-theme-text-muted"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <SearchInput value={search} onChange={setSearch} placeholder="Search contact or agent..." />
      </div>

      <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
        {calls.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => setOpenId(openId === c.id ? null : c.id)} aria-expanded={openId === c.id} className="w-full flex items-center gap-3 p-3 text-left hover:bg-theme-subtle cursor-pointer">
              <span className={`material-symbols-outlined text-[20px] ${c.status === "missed" ? "text-rose-500" : "text-theme-text-muted"}`} title={c.status}>
                {icon(c)}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[12.5px] font-semibold text-theme-text-primary">{c.contactName}</span>
                <span className="block text-[11.5px] text-theme-text-muted capitalize">
                  {c.direction} · {c.status === "missed" ? <span className="text-rose-600 dark:text-rose-400">missed</span> : c.status} · {c.agent || "No agent"}
                </span>
              </span>
              <span className="font-mono text-[12px] text-theme-text-secondary w-14 text-right">{length(c.durationSec)}</span>
              <TimeAgo date={c.createdAt} className="w-16 text-right text-[11px] text-theme-text-dim" />
            </button>
            {openId === c.id && (
              <div className="px-12 pb-3 space-y-1.5">
                {c.transcript ? <p className="text-[12px] text-theme-text-secondary whitespace-pre-line">{c.transcript}</p> : <p className="text-[12px] text-theme-text-dim">No transcript for this call.</p>}
                <Link href={`/contacts/${c.contactId}`} className="text-[11.5px] underline text-theme-text-primary">
                  Open contact
                </Link>
              </div>
            )}
          </li>
        ))}
        {calls.length === 0 && <li className="p-8 text-center text-[12.5px] text-theme-text-dim">No calls found.</li>}
      </ul>
    </div>
  );
}
