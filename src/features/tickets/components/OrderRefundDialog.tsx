"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/common/FormField";
import { formatCurrency } from "@/lib/format";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderToggleRow } from "./OrderToggleRow";

// Refund: pick items and shipping, OR one custom amount
export function OrderRefundDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { refundOrder, isWorking } = useShopifyActions();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [shippingText, setShippingText] = useState("");
  const [amountText, setAmountText] = useState("");
  const [reason, setReason] = useState("");
  const [restock, setRestock] = useState(false);
  const [notify, setNotify] = useState(true);
  const [tellInChat, setTellInChat] = useState(true);

  const items = (order.items ?? []).filter((item) => (quantities[item.id] ?? 0) > 0).map((item) => ({ line_item_id: item.id, quantity: quantities[item.id] }));
  const shipping = Number(shippingText) || 0;
  const amount = Number(amountText) || 0;
  const isCustom = amount > 0;
  const canSend = isCustom ? true : items.length > 0 || shipping > 0;

  const submit = async () => {
    const what = isCustom ? { amount } : { items, shipping_amount: shipping };
    try {
      await refundOrder(order.id, { ticket_id: ticketId, ...what, reason: reason.trim() || undefined, restock: items.length > 0 ? restock : undefined, notify, tell_in_chat: tellInChat });
      onClose();
    } catch {
      // Shopify said no: the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Refund order ${order.orderNumber}`}
      description={`Order total ${formatCurrency(order.price, order.currency)}. The money goes back to the customer's payment method.`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={!canSend || isWorking}>
            {isWorking ? "Refunding…" : "Refund"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <fieldset disabled={isCustom} className="space-y-2 disabled:opacity-50">
          <legend className="text-[12px] font-medium text-theme-text-primary mb-1">Items to refund</legend>
          {(order.items ?? []).map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <span className="flex-1 min-w-0 truncate text-theme-text-primary">{item.title}</span>
              <span className="text-[11px] text-theme-text-muted">of {item.quantity}</span>
              <Input type="number" min={0} max={item.quantity} aria-label={`Quantity of ${item.title}`} value={quantities[item.id] ?? 0} onChange={(e) => setQuantities({ ...quantities, [item.id]: Math.min(item.quantity, Math.max(0, Number(e.target.value) || 0)) })} className="w-16" />
            </div>
          ))}
          <FormField label="Shipping to refund" help={order.shippingAmount ? `The order paid ${formatCurrency(order.shippingAmount, order.currency)} for shipping` : "This order has no shipping cost"}>
            <Input type="number" min={0} step="0.01" value={shippingText} onChange={(e) => setShippingText(e.target.value)} placeholder="0" className="w-32" />
          </FormField>
        </fieldset>

        <FormField label="Or a custom amount" help="Use this instead of items. The items and shipping above are ignored.">
          <Input type="number" min={0} step="0.01" value={amountText} onChange={(e) => setAmountText(e.target.value)} placeholder={order.currency} className="w-32" />
        </FormField>
        <FormField label="Reason (a note on the refund)">
          <Input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} className="w-full" />
        </FormField>
        {!isCustom && items.length > 0 && <OrderToggleRow label="Put the items back in stock" checked={restock} onChange={setRestock} />}
        <OrderToggleRow label="Email the customer" help="Shopify sends the refund email" checked={notify} onChange={setNotify} />
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
        {order.paidOnline === false && <p className="text-[11px] text-amber-600 dark:text-amber-400">This order was not paid online (for example cash on delivery), so no money will move by itself. Refund it by hand.</p>}
      </div>
    </Dialog>
  );
}
