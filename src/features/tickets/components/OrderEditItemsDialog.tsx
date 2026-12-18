"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { type EditPreview, useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";
import { OrderProductPicker } from "./OrderProductPicker";
import { OrderToggleRow } from "./OrderToggleRow";

interface Swap {
  variantId: string;
  title: string;
}
interface Added {
  variantId: string;
  title: string;
  price: string;
  quantity: number;
}

// Change what is in an order that has not shipped yet: another quantity, another size, an extra item, or take an item out.
// "Preview" shows the new total first and changes nothing; "Save changes" does it in Shopify.
export function OrderEditItemsDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { editItems, isWorking } = useShopifyActions();
  const items = order.items ?? [];
  const [quantities, setQuantities] = useState<Record<string, number>>(Object.fromEntries(items.map((i) => [i.id, i.quantity])));
  const [swaps, setSwaps] = useState<Record<string, Swap>>({});
  const [added, setAdded] = useState<Added[]>([]);
  const [picking, setPicking] = useState<string | "add" | null>(null); // an item's id (pick its new size) or "add"
  const [tellInChat, setTellInChat] = useState(true);
  const [notify, setNotify] = useState(false);
  const [preview, setPreview] = useState<EditPreview | null>(null);

  const changed = (item: (typeof items)[number]) => quantities[item.id] !== item.quantity || !!swaps[item.id];
  const changes = items
    .filter(changed)
    .map((item) => ({ line_item_id: item.id, quantity: quantities[item.id] !== item.quantity ? quantities[item.id] : undefined, variant_id: swaps[item.id]?.variantId }));
  const keptItems = items.filter((i) => (quantities[i.id] ?? 0) > 0).length + added.length;
  const nothingChanged = changes.length === 0 && added.length === 0;
  const body = { ticket_id: ticketId, tell_in_chat: tellInChat, notify, changes, add: added.map((a) => ({ variant_id: a.variantId, quantity: a.quantity })) };

  const touch = () => setPreview(null); // any change makes an old preview wrong
  const pick = (variantId: string, title: string, price: string) => {
    if (picking === "add") setAdded([...added, { variantId, title, price, quantity: 1 }]);
    else if (picking) setSwaps({ ...swaps, [picking]: { variantId, title } });
    setPicking(null);
    touch();
  };

  const run = async (isPreview: boolean) => {
    try {
      const result = await editItems(order.id, { ...body, preview: isPreview });
      if (isPreview) setPreview(result.preview);
      else onClose();
    } catch {
      // Shopify said no (for example the item already shipped): the reason is shown, the dialog stays open
    }
  };

  const money = (amount: number) => formatCurrency(amount, order.currency);

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Edit items: order ${order.orderNumber}`}
      description="Set a quantity to 0 to take an item out. Nothing changes in Shopify until you press Save changes."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button variant="secondary" onClick={() => run(true)} disabled={nothingChanged || keptItems === 0 || isWorking}>
            Preview total
          </Button>
          <Button onClick={() => run(false)} disabled={nothingChanged || keptItems === 0 || isWorking}>
            {isWorking ? "Saving…" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <p className={`truncate ${swaps[item.id] || quantities[item.id] === 0 ? "line-through text-theme-text-muted" : "text-theme-text-primary"}`}>{item.title}</p>
                {swaps[item.id] && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    → {swaps[item.id].title}{" "}
                    <button type="button" className="underline cursor-pointer" onClick={() => { const { [item.id]: _gone, ...rest } = swaps; setSwaps(rest); touch(); }}>
                      undo
                    </button>
                  </p>
                )}
              </div>
              <Input
                type="number"
                min={0}
                max={1000}
                aria-label={`Quantity of ${item.title}`}
                value={quantities[item.id] ?? 0}
                onChange={(e) => { setQuantities({ ...quantities, [item.id]: Math.min(1000, Math.max(0, Number(e.target.value) || 0)) }); touch(); }}
                className="w-16"
              />
              <Button size="sm" variant="secondary" icon="swap_horiz" onClick={() => setPicking(picking === item.id ? null : item.id)}>
                Change size
              </Button>
            </div>
          ))}
          {added.map((line, i) => (
            <div key={`${line.variantId}-${i}`} className="flex items-center gap-2">
              <span className="flex-1 min-w-0 truncate text-emerald-700 dark:text-emerald-300">+ {line.title}</span>
              <Input
                type="number"
                min={1}
                max={1000}
                aria-label={`Quantity of ${line.title}`}
                value={line.quantity}
                onChange={(e) => { setAdded(added.map((a, idx) => (idx === i ? { ...a, quantity: Math.min(1000, Math.max(1, Number(e.target.value) || 1)) } : a))); touch(); }}
                className="w-16"
              />
              <Button size="icon" variant="ghost" icon="delete" title="Remove" onClick={() => { setAdded(added.filter((_, idx) => idx !== i)); touch(); }} />
            </div>
          ))}
          <Button size="sm" variant="ghost" icon="add" onClick={() => setPicking(picking === "add" ? null : "add")}>
            Add an item
          </Button>
        </div>

        {picking && <OrderProductPicker onPick={pick} hint={picking === "add" ? "Pick the item to add." : "Pick the new size / colour: it replaces this item (same quantity)."} />}

        {keptItems === 0 && <p className="text-[11px] text-amber-600 dark:text-amber-400">An order needs at least one item. To remove everything, cancel the order instead.</p>}

        {preview && (
          <div className="rounded-lg border border-theme-border-rim bg-theme-subtle p-3 space-y-1">
            <p className="text-[12px] font-medium text-theme-text-primary">
              New total {money(preview.new_total)} <span className="text-theme-text-muted font-normal">(was {money(preview.old_total)})</span>
            </p>
            <p className="text-[11px] text-theme-text-secondary">{preview.items.map((i) => `${i.title} ×${i.quantity}`).join(", ")}</p>
            {preview.difference > 0 && <p className="text-[11px] text-amber-600 dark:text-amber-400">The customer owes {money(preview.difference)} more: send them an invoice or ask them to pay.</p>}
            {preview.difference < 0 && <p className="text-[11px] text-amber-600 dark:text-amber-400">{money(-preview.difference)} goes back to the customer: use Refund after saving.</p>}
            {preview.difference === 0 && <p className="text-[11px] text-theme-text-muted">The total does not change.</p>}
          </div>
        )}

        <OrderToggleRow label="Email the customer" help="Shopify sends the updated order" checked={notify} onChange={setNotify} />
        <OrderToggleRow label="Tell the customer in the chat" help="A short reply with the new items and total is sent in this ticket" checked={tellInChat} onChange={setTellInChat} />
      </div>
    </Dialog>
  );
}
