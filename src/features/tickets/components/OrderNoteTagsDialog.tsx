"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/common/FormField";
import { useShopifyActions } from "@/features/shopify/hooks/useShopifyOrders";

const splitTags = (text: string) => text.split(",").map((t) => t.trim()).filter(Boolean);

// A note for the team and tags on the order in Shopify ("gift", "urgent"), so the warehouse sees them. The customer is not told.
export function OrderNoteTagsDialog({ order, ticketId, onClose }: { order: ShopifyOrder; ticketId: string; onClose: () => void }) {
  const { saveNoteTags, isWorking } = useShopifyActions();
  const [note, setNote] = useState("");
  const [newTags, setNewTags] = useState("");
  const [removed, setRemoved] = useState<string[]>([]);
  const current = order.tags ?? [];

  const add = splitTags(newTags);
  const nothingToSave = !note.trim() && add.length === 0 && removed.length === 0;
  const tooLong = add.some((t) => t.length > 40);

  const toggleRemoved = (tag: string) => setRemoved(removed.includes(tag) ? removed.filter((t) => t !== tag) : [...removed, tag]);

  const submit = async () => {
    try {
      await saveNoteTags(order.id, { ticket_id: ticketId, note: note.trim() || undefined, add_tags: add.length ? add : undefined, remove_tags: removed.length ? removed : undefined });
      onClose();
    } catch {
      // Shopify said no: the reason is shown, the dialog stays open
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Note and tags: order ${order.orderNumber}`}
      description="For your team and the warehouse. The customer is not told."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={nothingToSave || tooLong || isWorking}>
            {isWorking ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {order.note && (
          <div>
            <p className="text-[11px] font-medium text-theme-text-muted mb-0.5">Note on the order now</p>
            <p className="text-[12px] whitespace-pre-wrap text-theme-text-secondary rounded-lg bg-theme-subtle p-2">{order.note}</p>
          </div>
        )}
        <FormField label="Add a note" help="It is added under the note above (with your name)">
          <textarea
            rows={3}
            value={note}
            maxLength={1000}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Gift wrap, card says: Happy birthday Ayesha"
            aria-label="Note"
            className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
          />
        </FormField>
        <div>
          <p className="text-[12px] font-medium text-theme-text-primary mb-1">Tags now</p>
          {current.length === 0 ? (
            <p className="text-[11px] text-theme-text-muted">No tags yet.</p>
          ) : (
            <div className="flex flex-wrap gap-1">
              {current.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleRemoved(tag)}
                  title={removed.includes(tag) ? "Keep this tag" : "Remove this tag"}
                  className={`px-2 py-0.5 rounded-full border text-[11px] cursor-pointer ${removed.includes(tag) ? "line-through opacity-50 border-rose-500/40 text-rose-600" : "border-theme-border-rim text-theme-text-primary"}`}
                >
                  {tag} ×
                </button>
              ))}
            </div>
          )}
        </div>
        <FormField label="Add tags" help="Separate with commas, e.g. gift, urgent" error={tooLong ? "A tag can have up to 40 letters" : ""}>
          <Input value={newTags} onChange={(e) => setNewTags(e.target.value)} placeholder="gift, urgent" className="w-full" />
        </FormField>
      </div>
    </Dialog>
  );
}
