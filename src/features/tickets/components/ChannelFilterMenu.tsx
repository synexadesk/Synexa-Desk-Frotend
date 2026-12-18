"use client";

import { useState } from "react";
import { Ticket } from "@/types";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { useTicketStore } from "../hooks/useTicketStore";
import { useTickets } from "../hooks/useTickets";
import { CHANNEL_TABS } from "../constants";

// Channel button next to the search box. Click it to see tickets from one channel only.
// `tickets` = tickets in the current view, so each count matches what you'll see after picking.
export function ChannelFilterMenu({ tickets }: { tickets: Ticket[] }) {
  const { tickets: allTickets } = useTickets();
  const { activeChannel, setChannel } = useTicketStore();
  const [isOpen, setIsOpen] = useState(false);

  // Only list channels that have at least one ticket
  const channels = CHANNEL_TABS.filter((tab) => allTickets.some((t) => tab.channels.includes(t.channel)));
  const selected = CHANNEL_TABS.find((tab) => tab.id === activeChannel);

  const pick = (id: string) => {
    setChannel(id);
    setIsOpen(false);
  };

  const itemClass = (isActive: boolean) =>
    `w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12px] cursor-pointer ${
      isActive ? "bg-theme-selected text-theme-text-primary font-semibold" : "text-theme-text-muted hover:bg-theme-subtle hover:text-theme-text-primary"
    }`;

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={selected ? `Channel: ${selected.label}` : "Filter by channel"}
        className={`w-7 h-7 rounded-lg flex items-center justify-center border cursor-pointer ${
          isOpen || selected
            ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
            : "bg-theme-card text-theme-text-muted hover:text-theme-text-primary border-theme-border-rim"
        }`}
      >
        <span className="material-symbols-outlined text-[15px]">hub</span>
      </button>

      {isOpen && (
        <>
          {/* Click anywhere outside to close */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute right-0 top-[calc(100%+4px)] z-50 w-56 p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl">
            <p className="px-2 pt-1.5 pb-1 text-[9.5px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Channels</p>

            <button type="button" onClick={() => pick("all")} className={itemClass(!selected)}>
              <span className="material-symbols-outlined text-[16px]">apps</span>
              <span className="flex-1 text-left">All channels</span>
              <span className="font-mono text-[10.5px]">{tickets.length}</span>
            </button>

            {channels.map((tab) => (
              <button key={tab.id} type="button" onClick={() => pick(tab.id)} className={itemClass(activeChannel === tab.id)}>
                <ChannelIcon channel={tab.channels[0]} className="w-4 h-4" />
                <span className="flex-1 text-left">{tab.label}</span>
                <span className="font-mono text-[10.5px]">{tickets.filter((t) => tab.channels.includes(t.channel)).length}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
