"use client";

import { useTicketCounters } from "../hooks/useTickets";
import { REPLY_STATES } from "../constants";

// Three pills above the list: needs a reply (red), awaiting the customer (amber), resolved today (teal)
export function TicketCounters() {
  const counters = useTicketCounters();
  const items = [
    { state: REPLY_STATES.needs_reply, value: counters.needs_reply },
    { state: REPLY_STATES.awaiting, value: counters.awaiting },
    { state: REPLY_STATES.resolved, value: counters.resolved_today },
  ];

  return (
    <div className="flex gap-1 px-2 pb-2" aria-label="Conversation counters">
      {items.map(({ state, value }) => (
        <span key={state.title} title={state.help} className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap ${state.box}`}>
          <span className="material-symbols-outlined text-[13px] leading-none">{state.icon}</span>
          {state.title}
          <b className="tabular-nums">{value}</b>
        </span>
      ))}
    </div>
  );
}
