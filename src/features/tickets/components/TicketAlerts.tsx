"use client";

import { useTicketAlerts } from "../hooks/useTickets";

// Plays the alert sounds when a customer writes, on every page (Profile → Notifications, Account settings → urgent alert).
// Nothing to see.
export function TicketAlerts() {
  useTicketAlerts();
  return null;
}
