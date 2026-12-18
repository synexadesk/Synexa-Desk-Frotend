"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useAddressFromChat, useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { showError, showSuccess } from "@/stores/toast-store";
import { OrderToggleRow } from "./OrderToggleRow";
import { AddressFields, isAddressComplete } from "./AddressFields";

// Change where the order is sent (the old address is filled in)
export function OrderAddressDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { changeAddress, isWorking } = useShopifyActions();
  const { readAddress, isReading } = useAddressFromChat();
  const old = order.shippingAddress ?? {};
  const [tellInChat, setTellInChat] = useState(true);
  const [form, setForm] = useState({
    first_name: old.firstName ?? "",
    last_name: old.lastName ?? "",
    address1: old.address1 ?? "",
    address2: old.address2 ?? "",
    city: old.city ?? "",
    province: old.province ?? "",
    zip: old.zip ?? "",
    country_code: old.countryCode ?? "",
    phone: old.phone ?? "",
  });

  // The AI reads the customer's messages and fills the form. The street, city, province and postal code are the new ones as written;
  // a name, phone or country the customer did not write stays as it was. Nothing is saved until the agent presses "Save address".
  const fillFromChat = async () => {
    try {
      const { found, address } = await readAddress(ticketId);
      if (!found) {
        showError("No address found in the customer's messages. Type it by hand.");
        return;
      }
      setForm((now) => ({
        ...address,
        first_name: address.first_name || now.first_name,
        last_name: address.last_name || now.last_name,
        country_code: address.country_code || now.country_code,
        phone: address.phone || now.phone,
      }));
      showSuccess("Filled from the chat. Check it before saving.");
    } catch {
      // the reason is shown
    }
  };

  const submit = async () => {
    try {
      await changeAddress(order.id, { ticket_id: ticketId, ...form, tell_in_chat: tellInChat });
      onClose();
    } catch {
      // Shopify said no: the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Shipping address of ${order.orderNumber}`}
      description="Only the order in Shopify changes. If a delivery company already has the order, tell them too."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={!isAddressComplete(form) || isWorking}>
            {isWorking ? "Saving…" : "Save address"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-theme-border-rim bg-theme-subtle px-3 py-2">
          <p className="text-[11px] text-theme-text-muted">Did the customer write the new address in the chat? Let the AI fill it in, then check it.</p>
          <Button size="sm" variant="secondary" icon="auto_awesome" onClick={fillFromChat} disabled={isReading}>
            {isReading ? "Reading…" : "Fill from chat"}
          </Button>
        </div>
        <AddressFields form={form} onChange={setForm} />
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
      </div>
    </Dialog>
  );
}
