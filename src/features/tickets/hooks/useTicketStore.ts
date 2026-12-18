import { create } from "zustand";
import { Customer, Ticket, TicketMessage } from "@/types";
import { MOCK_CUSTOMERS, MOCK_MESSAGES, MOCK_TICKETS } from "../mockData";

// What the ticket screen remembers while you work: the open ticket, the view, the search, the reply you are typing.
// The real tickets come from the backend: see useTickets.ts.
//
// `tickets`, `customers` and `messages` below are DEMO data, still used by screens that have no backend yet
// (Reports, Super Admin, Captain, Companies, My Inbox).

/** An agent who has a ticket open right now */
export interface TicketViewer {
  memberId: string;
  name: string;
}

interface TicketState {
  selectedTicketId: string;
  activeView: string;
  activeChannel: string; // "all" or a CHANNEL_TABS id like "whatsapp" (picked in the channel button)
  activeLabel: string; // "" or a label's title: only tickets with it (picked in the left sidebar, Settings → Labels → "Show in sidebar")
  search: string;
  draft: string;
  viewers: Record<string, TicketViewer[]>; // ticket id → the agents who have it open (live, from Socket.io)

  selectTicket: (id: string) => void;
  setView: (view: string) => void;
  setChannel: (channel: string) => void;
  setLabel: (title: string) => void;
  setSearch: (text: string) => void;
  setDraft: (text: string) => void;
  setViewers: (ticketId: string, viewers: TicketViewer[]) => void;

  // Demo data (see above)
  tickets: Ticket[];
  customers: Customer[];
  messages: Record<string, TicketMessage[]>; // ticketId -> messages
}

export const useTicketStore = create<TicketState>((set) => ({
  selectedTicketId: "",
  activeView: "mine",
  activeChannel: "all",
  activeLabel: "",
  search: "",
  draft: "",
  viewers: {},

  selectTicket: (id) => set({ selectedTicketId: id, draft: "" }),
  setView: (activeView) => set({ activeView }),
  setChannel: (activeChannel) => set({ activeChannel }),
  setLabel: (activeLabel) => set({ activeLabel }),
  setSearch: (search) => set({ search }),
  setDraft: (draft) => set({ draft }),
  setViewers: (ticketId, list) => set((s) => ({ viewers: { ...s.viewers, [ticketId]: list } })),

  tickets: MOCK_TICKETS,
  customers: MOCK_CUSTOMERS,
  messages: MOCK_MESSAGES,
}));
