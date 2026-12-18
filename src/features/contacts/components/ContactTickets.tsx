"use client";

import { useRouter } from "next/navigation";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { useTicketStore } from "@/features/tickets/hooks/useTicketStore";
import { useTickets } from "@/features/tickets/hooks/useTickets";
import { STATUS_LABELS } from "@/features/tickets/constants";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";

// Every ticket of this contact. Click one to open it in Tickets.
export function ContactTickets({ contactId }: { contactId: string }) {
  const router = useRouter();
  const tickets = useTickets().tickets.filter((t) => t.customerId === contactId); // from the backend
  const selectTicket = useTicketStore((s) => s.selectTicket);

  return (
    <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
      <h2 className="text-[13.5px] font-semibold text-theme-text-primary">Tickets ({tickets.length})</h2>
      {tickets.length === 0 ? (
        <p className="text-[12px] text-theme-text-muted">No tickets yet.</p>
      ) : (
        <ul className="divide-y divide-theme-border-subtle">
          {tickets.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  selectTicket(t.id);
                  router.push("/tickets");
                }}
                className="w-full flex items-center gap-2 py-2 text-left hover:bg-theme-subtle rounded cursor-pointer"
              >
                <ChannelIcon channel={t.channel} />
                <span className="font-mono text-[11.5px] text-theme-text-muted">#{t.number}</span>
                <span className="flex-1 truncate text-[12.5px] text-theme-text-primary">{t.subject}</span>
                <span className="text-[11px] text-theme-text-muted">{STATUS_LABELS[t.status]}</span>
                <TimeAgo date={t.updatedAt} className="w-14 text-right font-mono text-[10.5px] text-theme-text-dim" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
