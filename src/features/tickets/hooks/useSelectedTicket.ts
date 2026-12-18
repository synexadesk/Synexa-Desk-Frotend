import { useShopifyOrders } from "@/features/shopify/hooks/useShopifyOrders";
import { useTicketMessages, useTickets } from "./useTickets";
import { useTicketStore } from "./useTicketStore";

// The ticket that is open right now, its customer (with their Shopify orders) and its messages
export function useSelectedTicket() {
  const selectedTicketId = useTicketStore((s) => s.selectedTicketId);
  const { tickets, customers } = useTickets();

  const ticket = tickets.find((t) => t.id === selectedTicketId);
  const found = customers.find((c) => c.id === ticket?.customerId);
  const orderGroups = useShopifyOrders(found?.id);
  const messages = useTicketMessages(ticket?.id);

  const customer = found ? { ...found, orders: orderGroups.flatMap((g) => g.orders), orderGroups } : undefined;
  return { ticket, customer, messages };
}
