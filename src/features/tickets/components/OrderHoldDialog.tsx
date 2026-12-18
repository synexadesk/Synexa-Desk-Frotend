"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderToggleRow } from "./OrderToggleRow";

const REASONS = [
  ["INCORRECT_ADDRESS", "Waiting for the correct address"],
  ["AWAITING_PAYMENT", "Waiting for the payment"],
  ["AWAITING_RETURN_ITEMS", "Waiting for items to come back"],
  ["INVENTORY_OUT_OF_STOCK", "An item is out of stock"],
  ["UNKNOWN_DELIVERY_DATE", "Delivery date not known yet"],
  ["OTHER", "Another reason"],
];

// Stop the warehouse from shipping the order until it is released (for example while the customer sends a new address)
export function OrderHoldDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { holdOrder, releaseOrder, isWorking } = useShopifyActions();
  const [mode, setMode] = useState<"hold" | "release">("hold");
  const [reason, setReason] = useState("INCORRECT_ADDRESS");
  const [notes, setNotes] = useState("");
  const [tellInChat, setTellInChat] = useState(true);

  const submit = async () => {
    try {
      if (mode === "hold") await holdOrder(order.id, { ticket_id: ticketId, tell_in_chat: tellInChat, reason, notes: notes.trim() || undefined });
      else await releaseOrder(order.id, { ticket_id: ticketId, tell_in_chat: tellInChat });
      onClose();
    } catch {
      // Shopify said no (for example the order already shipped): the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Hold shipping: order ${order.orderNumber}`}
      description="A held order stays in Shopify but the warehouse does not pack or ship it."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={isWorking}>
            {isWorking ? "Please wait…" : mode === "hold" ? "Hold the order" : "Release the order"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="What to do">
          {(["hold", "release"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={`h-9 rounded-lg border text-[12.5px] cursor-pointer ${mode === m ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected font-semibold text-theme-text-primary" : "border-theme-border-rim text-theme-text-muted"}`}
            >
              {m === "hold" ? "Hold it" : "Release the hold"}
            </button>
          ))}
        </div>
        {mode === "hold" && (
          <>
            <FormField label="Why">
              <Select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full">
                {REASONS.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Note for the warehouse (optional)">
              <Input value={notes} maxLength={300} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Customer will send the new address today" className="w-full" />
            </FormField>
          </>
        )}
        {mode === "release" && <p className="text-[12px] text-theme-text-muted">Only a hold put here in OmniDesk is released. A hold from something else (like a fraud check) stays until you release it in Shopify.</p>}
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
      </div>
    </Dialog>
  );
}
