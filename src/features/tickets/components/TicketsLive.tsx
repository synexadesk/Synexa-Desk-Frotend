"use client";

import { useTicketsLive } from "../hooks/useTickets";
import { useTicketStore } from "../hooks/useTicketStore";

// Keeps the ticket screen live: new messages, status changes and "delivered / read" show up by themselves.
// (Nothing to see: it only listens to the backend's Socket.io events.)
export function TicketsLive() {
  const openTicketId = useTicketStore((s) => s.selectedTicketId);
  useTicketsLive(openTicketId || undefined);
  return null;
}
