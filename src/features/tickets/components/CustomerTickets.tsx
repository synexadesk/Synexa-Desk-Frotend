"use client";

import { useTicketStore } from "../hooks/useTicketStore";
import { useTickets } from "../hooks/useTickets";
import { useSelectedTicket } from "../hooks/useSelectedTicket";
import { StatusBadge } from "./StatusBadge";
import { TimeAgo } from "./TimeAgo";

// Right panel: all tickets from this customer (click to open one)
export function CustomerTickets() {
  const { ticket } = useSelectedTicket();
  const { tickets } = useTickets();
  const selectTicket = useTicketStore((s) => s.selectTicket);
  if (!ticket) return null;

  const customerTickets = tickets
    .filter((t) => t.customerId === ticket.customerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <section className="bg-theme-card border border-theme-border-rim rounded-xl p-3 space-y-1">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">
        Customer&apos;s tickets ({customerTickets.length})
      </h3>

      {customerTickets.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => selectTicket(t.id)}
          className={`w-full text-left p-1.5 rounded-lg space-y-0.5 cursor-pointer ${
            t.id === ticket.id ? "bg-theme-selected" : "hover:bg-theme-subtle"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10.5px] text-theme-text-muted">#{t.number}</span>
            <StatusBadge status={t.status} />
            <TimeAgo date={t.createdAt} className="ml-auto font-mono text-[10px] text-theme-text-dim" />
          </div>
          <p className="text-[11.5px] text-theme-text-primary truncate">{t.subject}</p>
        </button>
      ))}
    </section>
  );
}
