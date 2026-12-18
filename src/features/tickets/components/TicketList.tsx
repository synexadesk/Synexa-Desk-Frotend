"use client";

import { useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useLabels } from "@/features/settings/hooks/useLabels";
import { useTicketStore } from "../hooks/useTicketStore";
import { useTickets, useTicketSearch } from "../hooks/useTickets";
import { CHANNEL_TABS, VIEWS } from "../constants";
import { TicketRow } from "./TicketRow";
import { TicketFilterMenu } from "./TicketFilterMenu";
import { ChannelFilterMenu } from "./ChannelFilterMenu";
import { TicketCounters } from "./TicketCounters";

// Column 1: search + channel button + filter button + tickets (newest activity first)
export function TicketList() {
  const { tickets, customers, isLoading } = useTickets(); // from the backend
  const { activeView, setView, activeChannel, activeLabel, setLabel, search, setSearch, selectedTicketId, selectTicket } = useTicketStore();
  const { labels } = useLabels();
  const labelColors = Object.fromEntries(labels.map((l) => [l.title, l.color]));
  const me = useAuth().user?.name ?? "";

  const view = VIEWS.find((v) => v.id === activeView) || VIEWS[0];
  const channelTab = CHANNEL_TABS.find((c) => c.id === activeChannel); // undefined = All channels
  const customerName = (id: string) => customers.find((c) => c.id === id)?.name || "Unknown";
  const query = search.trim().toLowerCase();
  const foundInMessages = useTicketSearch(search); // the backend also looks inside the messages

  // 1. tickets in the view (My open, Pending...) that match the search
  const viewTickets = tickets
    .filter((t) => view.match(t, me))
    .filter(
      (t) =>
        !query ||
        t.subject.toLowerCase().includes(query) ||
        String(t.number).includes(query) ||
        customerName(t.customerId).toLowerCase().includes(query) ||
        foundInMessages.includes(t.id)
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  // 2. then only the selected channel, and only the label picked in the left sidebar
  const visibleTickets = viewTickets
    .filter((t) => !channelTab || channelTab.channels.includes(t.channel))
    .filter((t) => !activeLabel || t.tags.includes(activeLabel));

  // The three tabs above the list, with how many tickets each one has
  const tabs = [
    { id: "mine", label: "Mine" },
    { id: "unassigned", label: "Unassigned" },
    { id: "open", label: "All" },
  ].map((tab) => ({ ...tab, count: tickets.filter((t) => VIEWS.find((v) => v.id === tab.id)?.match(t, me)).length }));

  // Nothing open (or the open ticket is not in this list) → open the first one
  const firstId = visibleTickets[0]?.id;
  const selectedIsVisible = visibleTickets.some((t) => t.id === selectedTicketId);
  useEffect(() => {
    if (!selectedIsVisible && firstId) selectTicket(firstId);
  }, [selectedIsVisible, firstId, selectTicket]);

  return (
    <div className="w-80 flex-shrink-0 h-full flex flex-col bg-theme-panel border-r border-theme-border-subtle">
      <div className="flex items-center gap-4 px-3 pt-2.5 border-b border-theme-border-subtle" role="tablist" aria-label="Conversations">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeView === tab.id}
            onClick={() => setView(tab.id)}
            className={`pb-2 -mb-px text-[12.5px] border-b-2 cursor-pointer flex items-center gap-1 ${
              activeView === tab.id ? "border-sky-500 font-semibold text-sky-600 dark:text-sky-400" : "border-transparent text-theme-text-muted hover:text-theme-text-primary"
            }`}
          >
            {tab.label}
            <span className={`px-1.5 rounded-full text-[10.5px] tabular-nums ${activeView === tab.id ? "bg-sky-500/15" : "bg-theme-subtle"}`}>{tab.count}</span>
          </button>
        ))}
      </div>
      <div className="pt-2">
        <TicketCounters />
      </div>
      <div className="px-2 pb-2 border-b border-theme-border-subtle">
        {/* Search box + channel button + filter button */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[15px] text-theme-text-dim pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search #number, subject, customer, messages..."
              className="w-full h-7 pl-7 pr-2.5 rounded-lg bg-theme-card text-[12px] text-theme-text-primary placeholder:text-theme-text-dim border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            />
          </div>
          <ChannelFilterMenu tickets={viewTickets} />
          <TicketFilterMenu />
        </div>
        {/* The label picked in the left sidebar */}
        {activeLabel && (
          <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-theme-text-muted">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: labelColors[activeLabel] ?? "#94a3b8" }} />
            <span className="truncate">
              Label: <span className="font-semibold text-theme-text-primary">{activeLabel}</span>
            </span>
            <button type="button" onClick={() => setLabel("")} title="Show all labels" className="ml-auto flex items-center cursor-pointer hover:text-theme-text-primary">
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-theme-border-subtle">
        {visibleTickets.map((ticket) => (
          <TicketRow
            key={ticket.id}
            ticket={ticket}
            customerName={customerName(ticket.customerId)}
            labelColors={labelColors}
            isSelected={ticket.id === selectedTicketId}
            onClick={() => selectTicket(ticket.id)}
          />
        ))}

        {isLoading && <p className="p-6 text-center text-[11.5px] text-theme-text-dim">Loading tickets…</p>}
        {!isLoading && visibleTickets.length === 0 && (
          <p className="p-6 text-center text-[11.5px] text-theme-text-dim">No tickets here 🎉</p>
        )}
      </div>
    </div>
  );
}
