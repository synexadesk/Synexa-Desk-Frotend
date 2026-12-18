"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/common/FormField";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderToggleRow } from "./OrderToggleRow";

// Fix the customer's email or phone on the order and their Shopify profile (a wrong email sends the tracking mail to a stranger)
export function OrderContactDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { changeContact, isWorking } = useShopifyActions();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [tellInChat, setTellInChat] = useState(true);
  const [showErrors, setShowErrors] = useState(false);

  const emailValue = email.trim();
  const phoneValue = phone.trim();
  const errors = {
    email: emailValue && !/^\S+@\S+\.\S+$/.test(emailValue) ? "Enter a valid email" : "",
    phone: phoneValue && !/^\+?[\d\s().-]{7,20}$/.test(phoneValue) ? "Enter a valid phone number, for example +92 300 1234567" : "",
    any: !emailValue && !phoneValue ? "Enter the new email or phone" : "",
  };

  const submit = async () => {
    if (errors.email || errors.phone || errors.any) return setShowErrors(true);
    try {
      await changeContact(order.id, { ticket_id: ticketId, tell_in_chat: tellInChat, email: emailValue || undefined, phone: phoneValue || undefined });
      onClose();
    } catch {
      // Shopify said no (for example the email belongs to another customer): the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Customer details: order ${order.orderNumber}`}
      description="Changes the email / phone on the order and on the customer's Shopify profile. Leave a field empty to keep it."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={isWorking}>
            {isWorking ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <FormField label="New email" error={showErrors ? errors.email || errors.any : ""}>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="w-full" />
        </FormField>
        <FormField label="New phone" error={showErrors ? errors.phone : ""}>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 300 1234567" className="w-full" />
        </FormField>
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
      </div>
    </Dialog>
  );
}
