import type { TicketMessage } from "@/types";

/** The order numbers the customer wrote in this ticket ("#1003", "order 1003", "order number: 1003"), as digits */
export function mentionedOrderNumbers(messages: TicketMessage[]): Set<string> {
  const found = new Set<string>();
  for (const message of messages) {
    if (message.kind !== "customer") continue;
    const text = message.text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, " "); // not the digits of an email
    for (const match of text.matchAll(/#\s*(\d{3,10})|order\s*(?:no\.?|number|num|id)?\s*[:#-]?\s*(\d{3,10})/gi)) found.add(match[1] ?? match[2]);
  }
  return found;
}

/** Is this order ("#1003", "EU-1003") one of the numbers the customer wrote? */
export const isMentioned = (orderNumber: string, mentioned: Set<string>) => mentioned.has(orderNumber.replace(/\D/g, ""));
