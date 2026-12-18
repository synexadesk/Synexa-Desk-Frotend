"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderToggleRow } from "./OrderToggleRow";

const REASONS = [
  ["CUSTOMER", "The customer asked"],
  ["DECLINED", "Payment was declined"],
  ["FRAUD", "It looks like fraud"],
  ["INVENTORY", "Out of stock"],
  ["OTHER", "Other"],
];

// Cancel the order in Shopify (it cannot be undone)
export function OrderCancelDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { cancelOrder, isWorking } = useShopifyActions();
  const [reason, setReason] = useState("CUSTOMER");
  const [refund, setRefund] = useState(true);
  const [restock, setRestock] = useState(true);
  const [notify, setNotify] = useState(false);
  const [tellInChat, setTellInChat] = useState(true);

  const submit = async () => {
    try {
      await cancelOrder(order.id, { ticket_id: ticketId, reason, refund, restock, notify, tell_in_chat: tellInChat });
      onClose();
    } catch {
      // Shopify said no: the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Cancel order ${order.orderNumber}`}
      description="This cancels the order in Shopify. It cannot be undone."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Keep order
          </Button>
          <Button variant="danger" onClick={submit} disabled={isWorking}>
            {isWorking ? "Cancelling…" : "Cancel order"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <FormField label="Reason">
          <Select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full">
            {REASONS.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
        <OrderToggleRow label="Refund the money" help="Shopify sends it back to the customer's payment method" checked={refund} onChange={setRefund} />
        <OrderToggleRow label="Put the items back in stock" checked={restock} onChange={setRestock} />
        <OrderToggleRow label="Email the customer" help="Shopify sends the cancellation email" checked={notify} onChange={setNotify} />
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
        {refund && order.paidOnline === false && <p className="text-[11px] text-amber-600 dark:text-amber-400">This order was not paid online (for example cash on delivery), so no money will move by itself.</p>}
      </div>
    </Dialog>
  );
}
