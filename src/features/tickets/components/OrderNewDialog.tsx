"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderProductPicker } from "./OrderProductPicker";
import { OrderToggleRow } from "./OrderToggleRow";
import { OrderPaymentFields } from "./OrderPaymentFields";

interface Line {
  variantId: string;
  title: string;
  price: string;
  quantity: number;
}

// A brand new order for the ticket's customer: pick products, then paid or payment pending
export function OrderNewDialog({ contactId, customerName, ticketId, onClose }: { contactId: string; customerName: string; ticketId: string; onClose: () => void }) {
  const { createOrder, isWorking } = useShopifyActions();
  const [lines, setLines] = useState<Line[]>([]);
  const [paid, setPaid] = useState(false);
  const [invoice, setInvoice] = useState(false);
  const [message, setMessage] = useState("");
  const [tellInChat, setTellInChat] = useState(true);

  const add = (variantId: string, title: string, price: string) => {
    const same = lines.find((l) => l.variantId === variantId);
    setLines(same ? lines.map((l) => (l === same ? { ...l, quantity: l.quantity + 1 } : l)) : [...lines, { variantId, title, price, quantity: 1 }]);
  };
  const setQuantity = (variantId: string, quantity: number) => setLines(lines.map((l) => (l.variantId === variantId ? { ...l, quantity } : l)).filter((l) => l.quantity > 0));

  const submit = async () => {
    try {
      await createOrder({ ticket_id: ticketId, tell_in_chat: tellInChat, contact_id: contactId, items: lines.map((l) => ({ variant_id: l.variantId, title: l.title, price: l.price, quantity: l.quantity })), paid, invoice, message: invoice ? message.trim() || undefined : undefined });
      onClose();
    } catch {
      // Shopify said no: the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="New order"
      description={`For ${customerName}. Nothing is created in Shopify until you press Create order.`}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={lines.length === 0 || isWorking}>
            {isWorking ? "Creating…" : "Create order"}
          </Button>
        </>
      }
    >
      <div className="grid md:grid-cols-2 gap-4">
        <OrderProductPicker onPick={add} />

        <div className="space-y-3">
          <div className="space-y-2">
            <p className="text-[12px] font-medium text-theme-text-primary">In this order</p>
            {lines.length === 0 && <p className="text-theme-text-muted">Pick a product on the left.</p>}
            {lines.map((line) => (
              <div key={line.variantId} className="flex items-center gap-2">
                <span className="flex-1 min-w-0 truncate text-theme-text-primary">{line.title}</span>
                <span className="text-[11px] text-theme-text-muted">{line.price}</span>
                <Input type="number" min={0} max={1000} aria-label={`Quantity of ${line.title}`} value={line.quantity} onChange={(e) => setQuantity(line.variantId, Math.max(0, Number(e.target.value) || 0))} className="w-16" />
              </div>
            ))}
          </div>
          <OrderPaymentFields paid={paid} onPaid={setPaid} invoice={invoice} onInvoice={setInvoice} message={message} onMessage={setMessage} paidText="Already paid (for example by phone)" />
          <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
        </div>
      </div>
    </Dialog>
  );
}
