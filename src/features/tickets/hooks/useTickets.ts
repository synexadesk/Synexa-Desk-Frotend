"use client";

// Tickets ↔ backend. Every ticket screen gets its data from this file.
//   GET   /tickets                                 the list
//   GET   /tickets?search=                         search (also finds words inside the messages)
//   GET   /tickets/counters                        needs a reply / awaiting / solved today
//   GET   /tickets/:id/messages                    the conversation
//   PATCH /tickets/:id                             subject, status, priority, type, assignee, team
//   PUT   /tickets/:id/labels                      tags
//   POST  /tickets/:id/messages                    reply / internal note
//   POST  /tickets/:id/messages/file               reply / note with a file (multipart)
//   POST  /tickets/:id/messages/:id/retry          send a failed reply again
//   POST  /tickets/:id/drafts/:id/send | discard   AI drafts (review mode)
//   PATCH /tickets/:id/ai                          the AI on / off button of one chat
//   POST  /tickets/:id/csat                        send the satisfaction survey now
// Live: Socket.io events → the changed data is loaded again. "ticket.viewers" → who has the open ticket open too.

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { socket } from "@/lib/socket";
import { playTone, playUrgentAlert } from "@/lib/sound";
import { showError, showSuccess } from "@/stores/toast-store";
import type { ChannelType, Customer, Ticket, TicketMessage, TicketPriority, TicketStatus, TicketType } from "@/types";
import { useAgents } from "@/features/settings/hooks/useAgents";
import { useTeams } from "@/features/settings/hooks/useTeams";
import { labelIdsFor, useLabels } from "@/features/settings/hooks/useLabels";
import { useTicketStore } from "./useTicketStore";
import { useAuth } from "@/providers/AuthProvider";
import { useAccount } from "@/features/settings/hooks/useAccount";
import { useProfile } from "@/features/profile/hooks/useProfile";

// ---------- What the backend sends (only the fields we use) ----------

interface ApiTicket {
  id: string;
  number: number;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  type: TicketType;
  order_number: string | null;
  first_response_due_at: string | null;
  next_response_due_at: string | null;
  resolution_due_at: string | null;
  sla_policies: { id: string; name: string } | null;
  assigned_to_ai: boolean;
  reply_state?: Ticket["replyState"];
  created_at: string;
  last_activity_at: string;
  contacts: { id: string; name: string; email: string | null; phone: string | null } | null;
  inboxes: { id: string; name: string; channel_type: ChannelType };
  teams: { id: string; name: string } | null;
  tenant_members: { id: string; users: { name: string } } | null; // the assignee
  ticket_labels: { labels: { id: string; title: string } }[];
}

interface ApiMessage {
  id: string;
  ticket_id: string;
  kind: "incoming" | "outgoing" | "note" | "ai_suggestion" | "ai_draft" | "activity";
  sender_type: "contact" | "member" | "assistant" | "system";
  sender_name: string;
  content: string;
  created_at: string;
  delivery_status: TicketMessage["deliveryStatus"] | null;
  content_attributes: { error?: string; reviewed_by?: string; edited?: boolean }; // reviewed_by: the agent who approved an AI draft
  message_attachments?: { id: string; file_name: string; content_type: string; size_bytes: number; url: string }[];
  draft: { status: "waiting" | "sent" | "discarded" | "replaced"; reviewer_member_id: string | null; review_by_anyone: boolean; decided_at: string | null } | null;
}

// ---------- Backend → the shapes the screens already use ----------

/** Shown as the assignee when Captain (AI) owns the ticket */
export const AI_AGENT = "AI Agent";

function toTicket(t: ApiTicket): Ticket {
  return {
    id: t.id,
    number: t.number,
    subject: t.subject,
    status: t.status,
    priority: t.priority,
    type: t.type,
    customerId: t.contacts?.id ?? "",
    channel: t.inboxes.channel_type,
    inboxId: t.inboxes.id,
    assignee: t.tenant_members?.users.name ?? (t.assigned_to_ai ? AI_AGENT : ""),
    team: t.teams?.name ?? "",
    tags: t.ticket_labels.map((l) => l.labels.title),
    replyState: t.reply_state ?? null,
    orderNumber: t.order_number ?? undefined,
    slaDueAt: t.first_response_due_at ?? t.next_response_due_at ?? undefined,
    resolutionDueAt: t.resolution_due_at ?? undefined,
    slaPolicy: t.sla_policies ?? undefined,
    createdAt: t.created_at,
    updatedAt: t.last_activity_at,
  };
}

function toCustomer(c: NonNullable<ApiTicket["contacts"]>): Customer {
  return { id: c.id, name: c.name, email: c.email ?? "", phone: c.phone ?? undefined, totalSpent: 0, orders: [] };
}

const MESSAGE_KINDS: Record<ApiMessage["kind"], TicketMessage["kind"]> = {
  incoming: "customer",
  outgoing: "agent",
  note: "note",
  ai_suggestion: "ai",
  ai_draft: "draft",
  activity: "event",
};

/** Who sent a reply, in words: an agent, the AI by itself, or an AI draft an agent approved (maybe after editing it) */
function sentBy(m: ApiMessage): string | undefined {
  if (m.kind !== "outgoing") return undefined;
  const reviewer = m.content_attributes?.reviewed_by;
  if (m.sender_type === "assistant" && reviewer) return m.content_attributes.edited ? `AI draft · edited & sent by ${reviewer}` : `AI draft · approved by ${reviewer}`;
  if (m.sender_type === "assistant") return "Sent by AI";
  if (m.sender_type === "system") return "Sent automatically";
  return `Sent by ${m.sender_name}`;
}

function toMessage(m: ApiMessage): TicketMessage {
  return {
    id: m.id,
    ticketId: m.ticket_id,
    kind: MESSAGE_KINDS[m.kind],
    author: m.sender_name,
    text: m.content,
    createdAt: m.created_at,
    deliveryStatus: m.delivery_status ?? undefined,
    error: m.content_attributes?.error,
    sentBy: sentBy(m),
    attachments: m.message_attachments?.map((f) => ({ id: f.id, name: f.file_name, contentType: f.content_type, size: f.size_bytes, url: f.url })),
    draft: m.draft
      ? {
          status: m.draft.status,
          reviewerId: m.draft.review_by_anyone || !m.draft.reviewer_member_id ? "anyone" : m.draft.reviewer_member_id,
          decidedAt: m.draft.decided_at ?? undefined,
        }
      : undefined,
  };
}

// ---------- Reading ----------

/** The open store's tickets (newest activity first) and their customers */
export function useTickets() {
  const query = useQuery({
    queryKey: ["tickets"],
    queryFn: () => apiRequest<{ data: ApiTicket[] }>("/tickets?per_page=100"),
    select: (page) => ({
      tickets: page.data.map(toTicket),
      customers: page.data.filter((t) => t.contacts).map((t) => toCustomer(t.contacts!)),
    }),
  });
  return {
    tickets: query.data?.tickets ?? NO_TICKETS,
    customers: query.data?.customers ?? NO_CUSTOMERS,
    isLoading: query.isLoading,
  };
}
const NO_TICKETS: Ticket[] = [];

/** The three numbers above the list. They are loaded again together with the list (same "tickets" key). */
export function useTicketCounters() {
  const query = useQuery({ queryKey: ["tickets", "counters"], queryFn: () => apiRequest<{ needs_reply: number; awaiting: number; resolved_today: number }>("/tickets/counters") });
  return query.data ?? { needs_reply: 0, awaiting: 0, resolved_today: 0 };
}
const NO_CUSTOMERS: Customer[] = [];

/**
 * Ids of the tickets the backend finds for these words: subject, customer, #number AND the messages.
 * Asks 300 ms after you stop typing, from 2 letters on.
 */
export function useTicketSearch(text: string) {
  const [words, setWords] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setWords(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const query = useQuery({
    queryKey: ["tickets", "search", words],
    enabled: words.length >= 2,
    queryFn: () => apiRequest<{ data: ApiTicket[] }>(`/tickets?per_page=100&search=${encodeURIComponent(words)}`),
    select: (page) => page.data.map((t) => t.id),
  });
  return words.length >= 2 && query.data ? query.data : NO_IDS;
}
const NO_IDS: string[] = [];

/** One ticket's conversation, oldest first */
export function useTicketMessages(ticketId?: string) {
  const query = useQuery({
    queryKey: ["messages", ticketId],
    enabled: !!ticketId,
    queryFn: () => apiRequest<ApiMessage[]>(`/tickets/${ticketId}/messages`),
    select: (list) => list.map(toMessage),
  });
  return query.data ?? NO_MESSAGES;
}
const NO_MESSAGES: TicketMessage[] = [];

// ---------- Changing ----------

export function useTicketActions() {
  const queryClient = useQueryClient();
  const { agents } = useAgents();
  const { teams } = useTeams();
  const { labels } = useLabels();

  // After a change: load the list (and that ticket's messages) again
  const reload = (ticketId: string) => {
    queryClient.invalidateQueries({ queryKey: ["tickets"] });
    queryClient.invalidateQueries({ queryKey: ["messages", ticketId] });
  };

  const update = useMutation({
    mutationFn: async ({ id, changes }: { id: string; changes: Partial<Ticket> }) => {
      // The screens use names ("Ali Raza", "Billing"); the backend wants ids
      const body: Record<string, unknown> = {
        subject: changes.subject,
        status: changes.status,
        priority: changes.priority,
        type: changes.type,
      };
      if (changes.assignee !== undefined) {
        if (changes.assignee === AI_AGENT) body.assigned_to_ai = true;
        else body.assignee_member_id = agents.find((a) => a.name === changes.assignee)?.id ?? null;
      }
      if (changes.team !== undefined) body.team_id = teams.find((t) => t.name === changes.team)?.id ?? null;
      if (changes.slaPolicyId !== undefined) body.sla_policy_id = changes.slaPolicyId || null;

      if (Object.values(body).some((value) => value !== undefined)) {
        await apiRequest(`/tickets/${id}`, { method: "PATCH", body });
      }
      if (changes.tags) {
        await apiRequest(`/tickets/${id}/labels`, { method: "PUT", body: { label_ids: await labelIdsFor(changes.tags, labels) } });
        queryClient.invalidateQueries({ queryKey: ["labels"] }); // a new tag may have become a label
      }
    },
    onSuccess: (_, { id }) => reload(id),
    onError: (error, { id }) => {
      showError(error);
      reload(id); // show the real values again
    },
  });

  const send = useMutation({
    mutationFn: ({ ticketId, kind, text }: { ticketId: string; kind: "agent" | "note"; text: string }) =>
      apiRequest(`/tickets/${ticketId}/messages`, { method: "POST", body: { kind: kind === "agent" ? "outgoing" : "note", content: text } }),
    onSuccess: (_, { ticketId }) => reload(ticketId),
    onError: showError,
  });

  // A file (+ optional text), as a reply to the customer or a private note
  const sendFile = useMutation({
    mutationFn: ({ ticketId, kind, text, file }: { ticketId: string; kind: "agent" | "note"; text: string; file: File }) => {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind === "agent" ? "outgoing" : "note");
      if (text) form.append("content", text);
      return apiRequest(`/tickets/${ticketId}/messages/file`, { method: "POST", body: form });
    },
    onSuccess: (_, { ticketId }) => reload(ticketId),
    onError: showError,
  });

  const retry = useMutation({
    mutationFn: ({ ticketId, messageId }: { ticketId: string; messageId: string }) =>
      apiRequest(`/tickets/${ticketId}/messages/${messageId}/retry`, { method: "POST" }),
    onSuccess: (_, { ticketId }) => reload(ticketId),
    onError: showError,
  });

  const review = useMutation({
    mutationFn: ({ ticketId, messageId, decision, text }: { ticketId: string; messageId: string; decision: "send" | "discard"; text?: string }) =>
      apiRequest(`/tickets/${ticketId}/drafts/${messageId}/${decision}`, {
        method: "POST",
        body: decision === "send" && text !== undefined ? { content: text } : {},
      }),
    onSuccess: (_, { ticketId }) => reload(ticketId),
    onError: showError,
  });

  // The AI on / off button: Captain answers this chat or stays quiet
  const setAi = useMutation({
    mutationFn: ({ ticketId, enabled }: { ticketId: string; enabled: boolean }) =>
      apiRequest(`/tickets/${ticketId}/ai`, { method: "PATCH", body: { enabled } }),
    onSuccess: (_, { ticketId }) => reload(ticketId),
    onError: showError,
  });

  // The "Send CSAT" button: the survey goes to the customer through the ticket's own channel
  const sendCsat = useMutation({
    mutationFn: (ticketId: string) => apiRequest(`/tickets/${ticketId}/csat`, { method: "POST" }),
    onSuccess: (_, ticketId) => {
      showSuccess("Satisfaction survey sent");
      reload(ticketId);
    },
    onError: showError,
  });

  return {
    setTicketAi: (ticketId: string, enabled: boolean) => setAi.mutate({ ticketId, enabled }),
    isChangingAi: setAi.isPending,
    sendCsat: (ticketId: string) => sendCsat.mutate(ticketId),
    isSendingCsat: sendCsat.isPending,
    sendFile: sendFile.mutateAsync,
    isSendingFile: sendFile.isPending,
    updateTicket: (id: string, changes: Partial<Ticket>) => update.mutate({ id, changes }),
    sendMessage: (ticketId: string, kind: "agent" | "note", text: string) => send.mutateAsync({ ticketId, kind, text }),
    retryMessage: (ticketId: string, messageId: string) => retry.mutate({ ticketId, messageId }),
    reviewDraft: (ticketId: string, messageId: string, decision: "send" | "discard", text?: string) =>
      review.mutate({ ticketId, messageId, decision, text }),
    isSending: send.isPending,
  };
}

// ---------- Live updates ----------

/**
 * Listens to the backend's live events and loads what changed.
 * `openTicketId`: the ticket on screen also gets its "sent / delivered / read" updates.
 */
export function useTicketsLive(openTicketId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket) return;
    const onMessage = (message: { ticket_id: string }) => {
      queryClient.invalidateQueries({ queryKey: ["messages", message.ticket_id] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["shopify-orders"] }); // the customer may have just written an email: it is saved on the customer, so look for their orders again
    };
    const onTicket = () => queryClient.invalidateQueries({ queryKey: ["tickets"] });
    // Who has a ticket open right now (sent when someone opens or closes it). Listened to before joining, so the first list is not missed.
    const onViewers = (e: { ticket_id: string; viewers: { member_id: string; name: string }[] }) =>
      useTicketStore.getState().setViewers(e.ticket_id, e.viewers.map((v) => ({ memberId: v.member_id, name: v.name })));

    socket.on("message.created", onMessage);
    socket.on("ticket.viewers", onViewers);
    socket.on("message.updated", onMessage);
    socket.on("ticket.created", onTicket);
    socket.on("ticket.updated", onTicket);
    return () => {
      socket?.off("message.created", onMessage);
      socket?.off("ticket.viewers", onViewers);
      socket?.off("message.updated", onMessage);
      socket?.off("ticket.created", onTicket);
      socket?.off("ticket.updated", onTicket);
    };
  }, [queryClient]);

  // Join the open ticket's room (again after a reconnect)
  useEffect(() => {
    if (!socket || !openTicketId) return;
    const join = () => socket?.emit("ticket.join", { ticket_id: openTicketId });
    join();
    socket.on("ready", join);
    return () => {
      socket?.off("ready", join);
      socket?.emit("ticket.leave", { ticket_id: openTicketId });
    };
  }, [openTicketId]);
}

// ---------- Sounds when a customer writes ----------

/**
 * Plays a sound when a customer writes (on every page of the app):
 *  - Settings → Account settings → "Audio alert for urgent tickets": three beeps for a ticket with Urgent priority (for everyone who may see it)
 *  - Profile → Notifications → Audio alerts: the person's own sound, for every message or only their tickets, maybe only when the tab is hidden
 * The ticket is loaded first, so only tickets this person may see make a sound.
 */
export function useTicketAlerts() {
  const memberId = useAuth().user?.memberId;
  const urgentAlert = useAccount().account?.urgentAudioAlert ?? false;
  const { audio } = useProfile().profile;

  useEffect(() => {
    if (!socket) return;
    const onMessage = async (message: { ticket_id: string; kind: string }) => {
      if (message.kind !== "incoming") return;
      const wantsOwnSound = audio.tone !== "none" && (!audio.onlyWhenTabHidden || document.hidden);
      if (!urgentAlert && !wantsOwnSound) return;
      const ticket = await apiRequest<{ priority: string; assignee_member_id: string | null }>(`/tickets/${message.ticket_id}`).catch(() => null);
      if (!ticket) return; // not a ticket this person may see
      if (urgentAlert && ticket.priority === "urgent") return playUrgentAlert();
      if (wantsOwnSound && (audio.events === "all" || ticket.assignee_member_id === memberId)) playTone(audio.tone);
    };
    socket.on("message.created", onMessage);
    return () => {
      socket?.off("message.created", onMessage);
    };
  }, [memberId, urgentAlert, audio.tone, audio.events, audio.onlyWhenTabHidden]);
}
