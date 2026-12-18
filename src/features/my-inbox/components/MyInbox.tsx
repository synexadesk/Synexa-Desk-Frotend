"use client";

import { useState } from "react";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useTicketStore } from "@/features/tickets/hooks/useTicketStore";
import { TicketHeader, TicketMessages, TicketComposer } from "@/features/tickets/components";
import { NOTIFICATION_TYPES, useNotificationActions, useNotifications, type NotificationType } from "../hooks/useNotifications";
import { NotificationCard } from "./NotificationCard";

// My Inbox: your notifications on the left, the ticket opens on the right when you click one
export function MyInbox() {
  const { notifications, snoozed, isLoading } = useNotifications(); // from the backend
  const { setRead, markAllRead, removeRead } = useNotificationActions();
  const selectTicket = useTicketStore((s) => s.selectTicket);
  const [filter, setFilter] = useState<"all" | "unread" | NotificationType>("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = notifications
    .filter((n) => (filter === "all" ? true : filter === "unread" ? !n.read : n.type === filter))
    .sort((a, b) => (sort === "newest" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)));
  const open = notifications.find((n) => n.id === openId);

  return (
    <div className="flex h-full w-full overflow-hidden bg-theme-canvas">
      <section className="w-96 flex-shrink-0 flex flex-col bg-theme-panel border-r border-theme-border-subtle">
        <header className="p-3 space-y-2 border-b border-theme-border-subtle">
          <div className="flex items-center justify-between">
            <h1 className="text-[14px] font-semibold text-theme-text-primary">My Inbox</h1>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" icon="done_all" onClick={markAllRead}>
                Mark all read
              </Button>
              <Button variant="ghost" size="sm" icon="delete_sweep" onClick={removeRead}>
                Delete read
              </Button>
            </div>
          </div>
          <div className="flex gap-2">
            <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="flex-1" aria-label="Filter notifications">
              <option value="all">All notifications</option>
              <option value="unread">Unread only</option>
              {Object.entries(NOTIFICATION_TYPES).map(([id, t]) => (
                <option key={id} value={id}>
                  {t.label}
                </option>
              ))}
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort notifications">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </Select>
          </div>
        </header>

        <ul className="flex-1 overflow-y-auto">
          {visible.map((n) => (
            <NotificationCard
              key={n.id}
              notification={n}
              isOpen={n.id === openId}
              onOpen={() => {
                setOpenId(n.id);
                if (!n.read) setRead(n.id, true);
                if (n.ticket) selectTicket(n.ticket.id);
              }}
            />
          ))}
          {isLoading && <li className="p-8 text-center text-[12.5px] text-theme-text-muted">Loading…</li>}
          {!isLoading && visible.length === 0 && <li className="p-8 text-center text-[12.5px] text-theme-text-muted">You&apos;re all caught up.</li>}
        </ul>
        {snoozed > 0 && <p className="p-2 text-center text-[11px] text-theme-text-dim border-t border-theme-border-subtle">{snoozed} snoozed</p>}
      </section>

      {/* The ticket of the open notification (same view as in Tickets) */}
      <section className="flex-1 min-w-0 flex flex-col">
        {open?.ticket ? (
          <>
            <TicketHeader />
            <TicketMessages />
            <TicketComposer />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <span className="material-symbols-outlined text-[36px] text-theme-text-dim">notifications</span>
            <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">Pick a notification</p>
            <p className="text-[12px] text-theme-text-muted">Its ticket opens here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
