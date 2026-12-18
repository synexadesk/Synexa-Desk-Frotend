"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { formatCurrency } from "@/lib/format";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { showSuccess } from "@/stores/toast-store";
import { OrderToggleRow } from "./OrderToggleRow";

const MAX_PERCENT = 30; // the same limit as the backend: an agent cannot give more by mistake

// A "sorry" for the customer: a one-time discount code, or store credit on their account. Never more than the order's total.
export function OrderRewardDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { giveDiscount, giveCredit, isWorking } = useShopifyActions();
  const [kind, setKind] = useState<"discount" | "credit">("discount");
  const [type, setType] = useState<"percent" | "amount">("percent");
  const [value, setValue] = useState("10");
  const [days, setDays] = useState("14");
  const [tellInChat, setTellInChat] = useState(true);
  const [code, setCode] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const number = Number(value);
  const daysNumber = Number(days);
  const isPercent = kind === "discount" && type === "percent";
  const max = isPercent ? MAX_PERCENT : order.price;
  const errors = {
    value: !(number > 0) ? "Enter a number above 0" : number > max ? (isPercent ? `At most ${MAX_PERCENT}%` : `At most the order total (${formatCurrency(order.price, order.currency)})`) : "",
    days: days.trim() && !(Number.isInteger(daysNumber) && daysNumber >= 1 && daysNumber <= (kind === "discount" ? 365 : 730)) ? "Enter a whole number of days" : "",
  };

  const submit = async () => {
    if (errors.value || errors.days) return setShowErrors(true);
    const common = { ticket_id: ticketId, tell_in_chat: tellInChat, days: days.trim() ? daysNumber : undefined };
    try {
      if (kind === "credit") {
        await giveCredit(order.id, { ...common, amount: number });
        onClose();
      } else {
        const result = await giveDiscount(order.id, { ...common, percent: type === "percent" ? number : undefined, amount: type === "amount" ? number : undefined });
        setCode(result.code); // shown here too: the agent can read it out even when the chat is switched off
      }
    } catch {
      // Shopify said no (for example store credit is not switched on in the shop): the reason is shown, the dialog stays open
    }
  };

  if (code) {
    return (
      <Dialog open onClose={onClose} title="Discount code created" size="sm" footer={<Button onClick={onClose}>Done</Button>}>
        <div className="space-y-2 text-center">
          <p className="font-mono text-[20px] font-bold tracking-wider text-theme-text-primary">{code}</p>
          <Button size="sm" variant="secondary" icon="content_copy" onClick={() => { navigator.clipboard?.writeText(code).catch(() => {}); showSuccess("Code copied"); }}>
            Copy code
          </Button>
          <p className="text-[11px] text-theme-text-muted">{tellInChat ? "The customer has it in the chat." : "Send it to the customer yourself."} One use, for this customer.</p>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Discount or credit: order ${order.orderNumber}`}
      description="A thank-you or a sorry for the customer. It is cheaper than a refund: the money stays in your shop."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={isWorking}>
            {isWorking ? "Saving…" : kind === "discount" ? "Create code" : "Add credit"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="What to give">
          {([["discount", "Discount code"], ["credit", "Store credit"]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={kind === id}
              onClick={() => { setKind(id); setShowErrors(false); setDays(id === "discount" ? "14" : ""); }}
              className={`h-9 rounded-lg border text-[12.5px] cursor-pointer ${kind === id ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected font-semibold text-theme-text-primary" : "border-theme-border-rim text-theme-text-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {kind === "discount" && (
          <FormField label="Type">
            <Select value={type} onChange={(e) => setType(e.target.value as "percent" | "amount")} className="w-full">
              <option value="percent">Percent off (up to {MAX_PERCENT}%)</option>
              <option value="amount">A fixed amount off ({order.currency})</option>
            </Select>
          </FormField>
        )}
        <FormField label={isPercent ? "Percent" : `Amount (${order.currency})`} error={showErrors ? errors.value : ""}>
          <Input type="number" min={0} step={isPercent ? 1 : 0.01} value={value} onChange={(e) => setValue(e.target.value)} aria-label={isPercent ? "Percent" : "Amount"} className="w-full" />
        </FormField>
        <FormField label={kind === "discount" ? "Works for (days)" : "Expires after (days, optional)"} error={showErrors ? errors.days : ""}>
          <Input type="number" min={1} value={days} onChange={(e) => setDays(e.target.value)} placeholder={kind === "discount" ? "14" : "never"} aria-label="Days" className="w-full" />
        </FormField>
        {kind === "credit" && <p className="text-[11px] text-theme-text-muted">Store credit works only for customers who have an account in your shop (not guest checkout), and only when store credit is switched on in Shopify.</p>}
        <OrderToggleRow label="Tell the customer in the chat" help={kind === "discount" ? "The code is sent in this ticket" : "A short reply is sent in this ticket"} checked={tellInChat} onChange={setTellInChat} />
      </div>
    </Dialog>
  );
}
