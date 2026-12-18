"use client";

// My Inbox ↔ backend. Only your own notifications, in the open store.
//   GET    /notifications                 the list (+ unread and snoozed counts)
//   PATCH  /notifications/:id             { read }
//   POST   /notifications/read-all
//   POST   /notifications/:id/snooze      { until }
//   POST   /notifications/delete-read
//   DELETE /notifications/:id
// Live: "notification.created" (Socket.io) → the list is loaded again.

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { socket } from "@/lib/socket";
import { showError } from "@/stores/toast-store";
import type { ChannelType } from "@/types";

export type NotificationType = "ticket_created" | "assigned" | "mention" | "new_message" | "sla_missed" | "ai_draft";

export interface AppNotification {
  id: string;
  type: NotificationType;
  ticket: { id: string; number: number; subject: string; channel: ChannelType } | null;
  actor: string; // who caused it
  text: string;
  createdAt: string;
  read: boolean;
}

export const NOTIFICATION_TYPES: Record<NotificationType, { label: string; icon: string }> = {
  ticket_created: { label: "New ticket", icon: "confirmation_number" },
  assigned: { label: "Assigned to you", icon: "assignment_ind" },
  mention: { label: "Mentioned you", icon: "alternate_email" },
  new_message: { label: "New message", icon: "chat" },
  sla_missed: { label: "SLA missed", icon: "timer_off" },
  ai_draft: { label: "AI draft to review", icon: "smart_toy" },
};

// ---------- What the backend sends ----------

interface ApiNotification {
  id: string;
  type: NotificationType;
  actor_name: string;
  body: string;
  read_at: string | null;
  created_at: string;
  tickets: { id: string; number: number; subject: string; inboxes: { channel_type: ChannelType } } | null;
}

interface ApiNotificationList {
  data: ApiNotification[];
  unread: number;
  snoozed: number;
}

function toNotification(n: ApiNotification): AppNotification {
  return {
    id: n.id,
    type: n.type,
    ticket: n.tickets ? { id: n.tickets.id, number: n.tickets.number, subject: n.tickets.subject, channel: n.tickets.inboxes.channel_type } : null,
    actor: n.actor_name,
    text: n.body,
    createdAt: n.created_at,
    read: !!n.read_at,
  };
}

const NO_NOTIFICATIONS: AppNotification[] = [];

// ---------- Reading ----------

/** My notifications, newest first. Snoozed ones are left out until their time is up. */
export function useNotifications() {
  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiRequest<ApiNotificationList>("/notifications?per_page=100"),
  });
  return {
    notifications: query.data?.data.map(toNotification) ?? NO_NOTIFICATIONS,
    unread: query.data?.unread ?? 0,
    snoozed: query.data?.snoozed ?? 0,
    isLoading: query.isLoading,
  };
}

/** The red badge on "My Inbox" in the sidebar. Also keeps the list live (the sidebar is always on screen). */
export function useUnreadCount() {
  useNotificationsLive();
  return useNotifications().unread;
}

// ---------- Changing ----------

export function useNotificationActions() {
  const queryClient = useQueryClient();
  const done = { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }), onError: showError };

  const setRead = useMutation({
    mutationFn: ({ id, read }: { id: string; read: boolean }) => apiRequest(`/notifications/${id}`, { method: "PATCH", body: { read } }),
    ...done,
  });
  const markAllRead = useMutation({ mutationFn: () => apiRequest("/notifications/read-all", { method: "POST" }), ...done });
  const snooze = useMutation({
    mutationFn: ({ id, until }: { id: string; until: Date }) => apiRequest(`/notifications/${id}/snooze`, { method: "POST", body: { until: until.toISOString() } }),
    ...done,
  });
  const remove = useMutation({ mutationFn: (id: string) => apiRequest(`/notifications/${id}`, { method: "DELETE" }), ...done });
  const removeRead = useMutation({ mutationFn: () => apiRequest("/notifications/delete-read", { method: "POST" }), ...done });

  return {
    setRead: (id: string, read: boolean) => setRead.mutate({ id, read }),
    markAllRead: () => markAllRead.mutate(),
    snooze: (id: string, until: Date) => snooze.mutate({ id, until }),
    remove: (id: string) => remove.mutate(id),
    removeRead: () => removeRead.mutate(),
  };
}

// ---------- Live ----------

function useNotificationsLive() {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!socket) return;
    const reload = () => queryClient.invalidateQueries({ queryKey: ["notifications"] });
    socket.on("notification.created", reload);
    socket.on("ready", reload); // after a reconnect: catch up on what was missed
    return () => {
      socket?.off("notification.created", reload);
      socket?.off("ready", reload);
    };
  }, [queryClient]);
}
