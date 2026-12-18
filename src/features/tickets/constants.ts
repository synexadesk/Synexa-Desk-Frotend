import { ChannelType, Ticket, TicketPriority, TicketStatus, TicketType } from "@/types";

// The logged-in agent (demo)
export const ME = "Alex Mercer";

// Agents and teams are managed in Settings → Agents / Teams

export const STATUSES: TicketStatus[] = ["new", "open", "pending", "on_hold", "solved", "closed"];
export const PRIORITIES: TicketPriority[] = ["low", "normal", "high", "urgent"];
export const TYPES: TicketType[] = ["question", "problem", "incident", "task"];

export const CHANNEL_LABELS: Record<ChannelType, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  shopify: "Shopify Chat",
  messenger: "Messenger",
  email: "Email",
  web: "Web widget",
  sms: "SMS",
  telegram: "Telegram",
  line: "LINE",
  api: "API",
};

// Channels in the channel filter button. A channel only shows if at least one ticket uses it.
export const CHANNEL_TABS: { id: string; label: string; channels: ChannelType[] }[] = [
  { id: "whatsapp", label: "WhatsApp", channels: ["whatsapp"] },
  { id: "instagram", label: "Instagram", channels: ["instagram"] },
  { id: "facebook", label: "Facebook", channels: ["facebook", "messenger"] },
  { id: "tiktok", label: "TikTok", channels: ["tiktok"] },
  { id: "web", label: "Chat widget", channels: ["web"] },
  { id: "email", label: "Email", channels: ["email"] },
  { id: "shopify", label: "Shopify chat", channels: ["shopify"] },
];

export const STATUS_LABELS: Record<TicketStatus, string> = {
  new: "New",
  open: "Open",
  pending: "Pending",
  on_hold: "On-hold",
  solved: "Solved",
  closed: "Closed",
};

export const STATUS_COLORS: Record<TicketStatus, string> = {
  new: "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30",
  open: "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30",
  pending: "bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30",
  on_hold: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 border-zinc-500/30",
  solved: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
  closed: "bg-theme-subtle text-theme-text-muted border-theme-border-rim",
};

export const PRIORITY_COLORS: Record<TicketPriority, string> = {
  urgent: "bg-rose-500",
  high: "bg-orange-500",
  normal: "bg-sky-500",
  low: "bg-zinc-400",
};

// SLA clock only runs while the ticket is waiting on us
// The colour of a conversation card = whose turn it is (the backend works it out: ticket-reply-state.ts)
export const REPLY_STATES = {
  needs_reply: {
    title: "Needs reply",
    pillText: "Needs reply",
    icon: "error",
    help: "Given to the team and the customer is waiting for a person (red)",
    box: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    card: "bg-rose-500/[0.07]",
  },
  awaiting: {
    title: "Awaiting",
    pillText: "Awaiting",
    icon: "hourglass_top",
    help: "Our message was the last one: we wait for the customer (amber)",
    box: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    card: "bg-amber-500/[0.08]",
  },
  resolved: {
    title: "Resolved",
    pillText: "Resolved",
    icon: "check_circle",
    help: "Solved or closed (teal). The counter shows today's.",
    box: "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
    card: "bg-teal-500/[0.06]",
  },
} as const;

export function isSlaRunning(ticket: Ticket) {
  return ticket.status === "new" || ticket.status === "open";
}

// Left column views. `match` decides which tickets show up in each view (`me` = the logged-in agent's name).
export const VIEWS: { id: string; label: string; icon: string; match: (t: Ticket, me: string) => boolean }[] = [
  { id: "mine", label: "My open tickets", icon: "person", match: (t, me) => t.assignee === me && isSlaRunning(t) },
  { id: "unassigned", label: "Unassigned", icon: "person_off", match: (t) => !t.assignee && t.status !== "solved" && t.status !== "closed" },
  { id: "open", label: "All open", icon: "inbox", match: (t) => isSlaRunning(t) },
  { id: "pending", label: "Pending", icon: "hourglass_top", match: (t) => t.status === "pending" },
  { id: "on_hold", label: "On-hold", icon: "pause_circle", match: (t) => t.status === "on_hold" },
  { id: "solved", label: "Solved", icon: "check_circle", match: (t) => t.status === "solved" },
  { id: "all", label: "All tickets", icon: "list", match: () => true },
];
