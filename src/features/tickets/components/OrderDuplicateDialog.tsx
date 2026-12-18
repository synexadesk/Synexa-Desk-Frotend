"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderToggleRow } from "./OrderToggleRow";
import { OrderPaymentFields } from "./OrderPaymentFields";

// A new order with the same items, usually a replacement for something broken or wrong
export function OrderDuplicateDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { duplicateOrder, isWorking } = useShopifyActions();
  const [quantities, setQuantities] = useState<Record<string, number>>(Object.fromEntries((order.items ?? []).map((item) => [item.id, item.quantity])));
  const [paid, setPaid] = useState(true);
  const [invoice, setInvoice] = useState(false);
  const [message, setMessage] = useState("");
  const [tellInChat, setTellInChat] = useState(true);

  const items = (order.items ?? []).filter((item) => (quantities[item.id] ?? 0) > 0).map((item) => ({ variant_id: item.variantId, title: item.title, price: item.price, quantity: quantities[item.id] }));

  const submit = async () => {
    try {
      await duplicateOrder(order.id, { ticket_id: ticketId, tell_in_chat: tellInChat, items, paid, invoice, message: invoice ? message.trim() || undefined : undefined });
      onClose();
    } catch {
      // Shopify said no: the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Duplicate order ${order.orderNumber}`}
      description="Makes a new order for the same customer and address. Set a quantity to 0 to leave an item out."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={items.length === 0 || isWorking}>
            {isWorking ? "Creating…" : "Create order"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="space-y-2">
          {(order.items ?? []).map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <span className="flex-1 min-w-0 truncate text-theme-text-primary">{item.title}</span>
              <Input type="number" min={0} max={1000} aria-label={`Quantity of ${item.title}`} value={quantities[item.id] ?? 0} onChange={(e) => setQuantities({ ...quantities, [item.id]: Math.max(0, Number(e.target.value) || 0) })} className="w-16" />
            </div>
          ))}
        </div>
        <OrderPaymentFields paid={paid} onPaid={setPaid} invoice={invoice} onInvoice={setInvoice} message={message} onMessage={setMessage} paidText="A free replacement" />
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
      </div>
    </Dialog>
  );
}
