"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { useSelectedTicket } from "../hooks/useSelectedTicket";
import { isMentioned, mentionedOrderNumbers } from "../lib/mentionedOrders";
import { OrderActions } from "./OrderActions";
import { OrderNewDialog } from "./OrderNewDialog";

// Right panel: the customer's Shopify orders (the ticket's order is highlighted)
export function CustomerOrders() {
  const { ticket, customer, messages } = useSelectedTicket();
  const isAdmin = useAuth().user?.accessRole === "admin";
  const [isMakingOrder, setIsMakingOrder] = useState(false);
  if (!ticket || !customer) return null;
  const mentioned = mentionedOrderNumbers(messages); // the order numbers the customer wrote in this ticket
  const groups = customer.orderGroups ?? [];

  // A new order: for people who may change orders (a customer without orders has no order to tell us, so administrators)
  const canCreate = isAdmin || customer.orders.some((order) => order.canChange);
  if (customer.orders.length === 0 && !canCreate) return null;

  return (
    <section className="bg-theme-card border border-theme-border-rim rounded-xl p-3 space-y-1.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Shopify orders</h3>
        <div className="flex items-center gap-0.5">
          {canCreate && (
            <Button size="sm" variant="ghost" icon="add" onClick={() => setIsMakingOrder(true)}>
              New order
            </Button>
          )}
        </div>
      </div>
      {customer.orders.length === 0 && <p className="text-[11px] text-theme-text-muted">No orders yet.</p>}
      {isMakingOrder && <OrderNewDialog contactId={customer.id} customerName={customer.name} ticketId={ticket.id} onClose={() => setIsMakingOrder(false)} />}

      {groups.map((group) => (
        <div key={group.email} className="space-y-1.5">
          {/* With more than one email the orders are shown under the email they belong to */}
          {groups.length > 1 && (
            <div className="flex items-center gap-1 pt-1">
              <span className="material-symbols-outlined text-[13px] text-theme-text-dim">mail</span>
              <span className="font-mono text-[10.5px] text-theme-text-secondary truncate">{group.email}</span>
              {group.isDefault && <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold leading-none">default</span>}
            </div>
          )}
          {group.orders.length === 0 && groups.length > 1 && <p className="text-[10.5px] text-theme-text-muted pl-1">No orders for this email.</p>}
          {group.orders.map((order) => (
        <div
          key={order.id}
          className={`p-2 rounded-lg border space-y-0.5 ${
            isMentioned(order.orderNumber, mentioned) || order.orderNumber === ticket.orderNumber
              ? "bg-amber-500/10 border-amber-500/50 ring-1 ring-amber-500/40"
              : "bg-theme-cardalt border-theme-border-subtle"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-[11.5px] text-theme-text-primary">
              {order.orderNumber}
              {isMentioned(order.orderNumber, mentioned) && <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[9px] font-bold leading-none">mentioned</span>}
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-theme-subtle text-[9px] font-bold text-theme-text-secondary leading-none">
              {order.status}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[10.5px]">
            <span className="truncate text-theme-text-secondary">{order.title}</span>
            <span className="font-mono text-theme-text-primary flex-shrink-0">{formatCurrency(order.price, order.currency)}</span>
          </div>
          {order.trackingCode && (
            <p className="font-mono text-[10px] text-theme-text-muted">Tracking: {order.trackingCode}</p>
          )}
          {order.deliveredDate && <p className="font-mono text-[10px] text-theme-text-dim">{order.deliveredDate}</p>}
          {order.canChange && <OrderActions order={order} ticketId={ticket.id} />}
        </div>
          ))}
        </div>
      ))}
    </section>
  );
}
