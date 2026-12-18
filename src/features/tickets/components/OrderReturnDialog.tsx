"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderProductPicker } from "./OrderProductPicker";
import { OrderToggleRow } from "./OrderToggleRow";

const REASONS = [
  ["SIZE_TOO_SMALL", "Size too small"],
  ["SIZE_TOO_LARGE", "Size too large"],
  ["DEFECTIVE", "Defective or damaged"],
  ["WRONG_ITEM", "Wrong item received"],
  ["NOT_AS_DESCRIBED", "Not as described"],
  ["COLOR", "Colour is different"],
  ["STYLE", "Does not like the style"],
  ["UNWANTED", "Changed their mind"],
  ["OTHER", "Another reason"],
];

interface Replacement {
  variantId: string;
  title: string;
  quantity: number;
}

// The customer sends items back (a return), and may get other items instead (an exchange). Only items that already shipped.
export function OrderReturnDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { returnItems, isWorking } = useShopifyActions();
  const items = order.items ?? [];
  const shipped = order.status === "SHIPPED" || order.status === "DELIVERED";
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [reason, setReason] = useState("SIZE_TOO_SMALL");
  const [note, setNote] = useState("");
  const [exchange, setExchange] = useState(false);
  const [replacements, setReplacements] = useState<Replacement[]>([]);
  const [tellInChat, setTellInChat] = useState(true);

  const chosen = items.filter((i) => (quantities[i.id] ?? 0) > 0);
  const needsReplacement = exchange && replacements.length === 0;

  const submit = async () => {
    try {
      await returnItems(order.id, {
        ticket_id: ticketId,
        tell_in_chat: tellInChat,
        items: chosen.map((i) => ({ line_item_id: i.id, quantity: quantities[i.id], reason, note: note.trim() || undefined })),
        exchange: exchange ? replacements.map((r) => ({ variant_id: r.variantId, quantity: r.quantity })) : undefined,
      });
      onClose();
    } catch {
      // Shopify said no (for example the item was already returned): the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Return or exchange: order ${order.orderNumber}`}
      description="Starts a return in Shopify. The refund is a separate step (Refund) once the items are back."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={!shipped || chosen.length === 0 || needsReplacement || isWorking}>
            {isWorking ? "Saving…" : exchange ? "Start return and exchange" : "Start return"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {!shipped && <p className="text-[12px] text-amber-600 dark:text-amber-400">This order has not shipped yet, so there is nothing to return. Use Cancel, or Edit items to change it.</p>}
        <div className="space-y-2">
          <p className="text-[12px] font-medium text-theme-text-primary">Items coming back (quantity)</p>
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <span className="flex-1 min-w-0 truncate text-theme-text-primary">
                {item.title} <span className="text-theme-text-muted">(ordered {item.quantity})</span>
              </span>
              <Input
                type="number"
                min={0}
                max={item.quantity}
                disabled={!shipped}
                aria-label={`Quantity of ${item.title} to return`}
                value={quantities[item.id] ?? 0}
                onChange={(e) => setQuantities({ ...quantities, [item.id]: Math.min(item.quantity, Math.max(0, Number(e.target.value) || 0)) })}
                className="w-16"
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Why">
            <Select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full">
              {REASONS.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Note (optional)">
            <Input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="e.g. too tight at the shoulders" className="w-full" />
          </FormField>
        </div>

        <OrderToggleRow label="Exchange: send other items instead" help="The customer gets a replacement (for example a bigger size)" checked={exchange} onChange={setExchange} />
        {exchange && (
          <div className="space-y-2">
            {replacements.map((r, i) => (
              <div key={`${r.variantId}-${i}`} className="flex items-center gap-2">
                <span className="flex-1 min-w-0 truncate text-emerald-700 dark:text-emerald-300">+ {r.title}</span>
                <Input
                  type="number"
                  min={1}
                  max={1000}
                  aria-label={`Quantity of ${r.title}`}
                  value={r.quantity}
                  onChange={(e) => setReplacements(replacements.map((x, idx) => (idx === i ? { ...x, quantity: Math.min(1000, Math.max(1, Number(e.target.value) || 1)) } : x)))}
                  className="w-16"
                />
                <Button size="icon" variant="ghost" icon="delete" title="Remove" onClick={() => setReplacements(replacements.filter((_, idx) => idx !== i))} />
              </div>
            ))}
            <OrderProductPicker onPick={(variantId, title) => setReplacements([...replacements, { variantId, title, quantity: 1 }])} hint="Pick what the customer gets instead." />
            {needsReplacement && <p className="text-[11px] text-amber-600 dark:text-amber-400">Pick at least one replacement item, or turn Exchange off.</p>}
          </div>
        )}
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
      </div>
    </Dialog>
  );
}
