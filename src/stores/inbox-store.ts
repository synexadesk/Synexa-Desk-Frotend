import { create } from "zustand";
import type { BusinessDay, ChannelType, Inbox } from "@/types";

// One list of inboxes for the whole app: Settings → Inboxes manages them,
// Captain → Inboxes links an assistant to them.

export const DEFAULT_DAYS: BusinessDay[] = [
  { day: "Monday", open: true, from: "09:00", to: "18:00" },
  { day: "Tuesday", open: true, from: "09:00", to: "18:00" },
  { day: "Wednesday", open: true, from: "09:00", to: "18:00" },
  { day: "Thursday", open: true, from: "09:00", to: "18:00" },
  { day: "Friday", open: true, from: "09:00", to: "18:00" },
  { day: "Saturday", open: true, from: "10:00", to: "16:00" },
  { day: "Sunday", open: false, from: "10:00", to: "16:00" },
];

function newInbox(id: string, name: string, channel: ChannelType, assistantId: string | null, config: Record<string, string>): Inbox {
  return {
    id,
    name,
    channel,
    assistantId,
    greetingEnabled: channel === "web",
    greetingMessage: "Hi! 👋 How can we help you today?",
    csatEnabled: true,
    triageMode: "off",
    autoAssign: true,
    collaboratorIds: ["agent-alex", "agent-ali", "agent-sara"],
    businessHours: { enabled: false, timezone: "Asia/Karachi", days: DEFAULT_DAYS, outOfOfficeMessage: "We're closed right now. We'll reply when we're back!" },
    config,
  };
}

const MOCK_INBOXES: Inbox[] = [
  newInbox("inbox-whatsapp", "WhatsApp", "whatsapp", "asst-helper", { phoneNumber: "+92 300 1112233", apiKey: "wa_live_••••••" }),
  newInbox("inbox-instagram", "Instagram DM", "instagram", "asst-helper", { account: "@abcfashion.pk" }),
  newInbox("inbox-messenger", "Facebook Messenger", "messenger", null, { page: "ABC Fashion" }),
  newInbox("inbox-web", "Website chat widget", "web", "asst-helper", { websiteName: "ABC Fashion", domain: "abcfashion.pk" }),
  newInbox("inbox-email", "Email", "email", "asst-orders", { email: "support@abcfashion.pk" }),
  newInbox("inbox-shopify", "Shopify chat", "shopify", null, { storeUrl: "abcfashion.myshopify.com" }),
  newInbox("inbox-sms", "SMS", "sms", null, { phoneNumber: "+92 321 5550100", accountSid: "AC9f3••••" }),
];

interface InboxState {
  inboxes: Inbox[];
  addInbox: (name: string, channel: ChannelType, config: Record<string, string>) => string;
  updateInbox: (id: string, changes: Partial<Inbox>) => void;
  deleteInbox: (id: string) => void;
  setAssistant: (inboxId: string, assistantId: string | null) => void;
  unlinkAssistant: (assistantId: string) => void; // when an assistant is deleted
}

let idCounter = 0;

export const useInboxStore = create<InboxState>((set, get) => ({
  inboxes: MOCK_INBOXES,

  // Returns the new inbox id (so the page can open it)
  addInbox: (name, channel, config) => {
    const id = `inbox-${Date.now()}-${idCounter++}`;
    set({ inboxes: [...get().inboxes, newInbox(id, name, channel, null, config)] });
    return id;
  },

  updateInbox: (id, changes) => set({ inboxes: get().inboxes.map((i) => (i.id === id ? { ...i, ...changes } : i)) }),

  deleteInbox: (id) => set({ inboxes: get().inboxes.filter((i) => i.id !== id) }),

  setAssistant: (inboxId, assistantId) => set({ inboxes: get().inboxes.map((i) => (i.id === inboxId ? { ...i, assistantId } : i)) }),

  unlinkAssistant: (assistantId) =>
    set({ inboxes: get().inboxes.map((i) => (i.assistantId === assistantId ? { ...i, assistantId: null } : i)) }),
}));
