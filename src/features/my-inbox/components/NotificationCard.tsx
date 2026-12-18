"use client";

import { MoreMenu } from "@/components/common/MoreMenu";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { NOTIFICATION_TYPES, useNotificationActions, type AppNotification } from "../hooks/useNotifications";

const inHours = (hours: number) => new Date(Date.now() + hours * 3600000);
const tomorrowMorning = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d;
};

// One notification: what happened, on which ticket, when. Unread ones are highlighted.
export function NotificationCard({ notification, isOpen, onOpen }: { notification: AppNotification; isOpen: boolean; onOpen: () => void }) {
  const { setRead, remove, snooze } = useNotificationActions();
  const ticket = notification.ticket;
  const type = NOTIFICATION_TYPES[notification.type];

  return (
    <li
      className={`flex items-start gap-2.5 p-3 border-b border-theme-border-subtle ${isOpen ? "bg-theme-selected" : notification.read ? "" : "bg-sky-500/5"}`}
      aria-label={`${notification.read ? "Read" : "Unread"} notification`}
    >
      <span className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${notification.type === "ai_draft" ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "bg-theme-subtle text-theme-text-muted"}`}>
        <span className="material-symbols-outlined text-[16px]">{type.icon}</span>
      </span>

      <button type="button" onClick={onOpen} className="flex-1 min-w-0 text-left cursor-pointer">
        <span className="flex items-center gap-1.5 text-[11px] text-theme-text-muted">
          {ticket && <ChannelIcon channel={ticket.channel} />}
          <span className="font-mono">#{ticket?.number}</span>
          <span>· {type.label}</span>
          <TimeAgo date={notification.createdAt} className="ml-auto font-mono text-[10px] text-theme-text-dim" />
        </span>
        <span className={`block text-[12.5px] truncate ${notification.read ? "text-theme-text-secondary" : "font-semibold text-theme-text-primary"}`}>{ticket?.subject ?? "Ticket"}</span>
        <span className="block text-[11.5px] text-theme-text-muted truncate">
          {notification.actor}: {notification.text}
        </span>
      </button>

      {!notification.read && <span className="mt-2 w-2 h-2 rounded-full bg-sky-500 flex-shrink-0" title="Unread" />}
      <MoreMenu
        items={[
          notification.read
            ? { label: "Mark as unread", icon: "mark_email_unread", onClick: () => setRead(notification.id, false) }
            : { label: "Mark as read", icon: "mark_email_read", onClick: () => setRead(notification.id, true) },
          { label: "Snooze 1 hour", icon: "snooze", onClick: () => snooze(notification.id, inHours(1)) },
          { label: "Snooze until tomorrow", icon: "bedtime", onClick: () => snooze(notification.id, tomorrowMorning()) },
          { label: "Delete", icon: "delete", danger: true, onClick: () => remove(notification.id) },
        ]}
      />
    </li>
  );
}
