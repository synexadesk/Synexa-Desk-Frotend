"use client";

import { useState } from "react";
import type { ShopifyOrder } from "@/types";
import { Button } from "@/components/ui/button";
import { OrderAddressDialog } from "./OrderAddressDialog";
import { OrderCancelDialog } from "./OrderCancelDialog";
import { OrderContactDialog } from "./OrderContactDialog";
import { OrderDuplicateDialog } from "./OrderDuplicateDialog";
import { OrderEditItemsDialog } from "./OrderEditItemsDialog";
import { OrderHoldDialog } from "./OrderHoldDialog";
import { OrderNoteTagsDialog } from "./OrderNoteTagsDialog";
import { OrderRefundDialog } from "./OrderRefundDialog";
import { OrderReturnDialog } from "./OrderReturnDialog";
import { OrderRewardDialog } from "./OrderRewardDialog";

type Dialog = "cancel" | "refund" | "address" | "duplicate" | "edit" | "return" | "note" | "hold" | "contact" | "reward" | null;

// The buttons under one order in the right panel (only shown to people who may change orders).
// What makes sense depends on the order: items can only change before it ships, a return only after.
export function OrderActions({ order, ticketId }: { order: ShopifyOrder; ticketId: string }) {
  const [open, setOpen] = useState<Dialog>(null);
  const [showMore, setShowMore] = useState(false);
  const isCancelled = order.status === "CANCELLED";
  const notShipped = order.status === "PROCESSING";
  const hasShipped = order.status === "SHIPPED" || order.status === "DELIVERED";
  const close = () => setOpen(null);

  return (
    <>
      <div className="flex flex-wrap items-center gap-1 pt-1">
        {!isCancelled && (
          <Button size="sm" variant="danger-outline" icon="cancel" onClick={() => setOpen("cancel")}>
            Cancel
          </Button>
        )}
        <Button size="sm" variant="secondary" icon="payments" onClick={() => setOpen("refund")}>
          Refund
        </Button>
        {!isCancelled && (
          <Button size="sm" variant="secondary" icon="edit_location_alt" onClick={() => setOpen("address")}>
            Address
          </Button>
        )}
        {notShipped && (
          <Button size="sm" variant="secondary" icon="edit_note" onClick={() => setOpen("edit")}>
            Edit items
          </Button>
        )}
        {hasShipped && (
          <Button size="sm" variant="secondary" icon="assignment_return" onClick={() => setOpen("return")}>
            Return
          </Button>
        )}
        <Button size="sm" variant="secondary" icon="content_copy" onClick={() => setOpen("duplicate")}>
          Duplicate
        </Button>
        <Button size="sm" variant="ghost" icon={showMore ? "expand_less" : "expand_more"} onClick={() => setShowMore(!showMore)} aria-expanded={showMore}>
          More
        </Button>
      </div>
      {/* The less used tools: a second row (not a pop-up: the side panel would cut a pop-up off) */}
      {showMore && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          <Button size="sm" variant="secondary" icon="sell" onClick={() => setOpen("note")}>
            Note and tags
          </Button>
          {notShipped && (
            <Button size="sm" variant="secondary" icon="pause_circle" onClick={() => setOpen("hold")}>
              Hold shipping
            </Button>
          )}
          {!isCancelled && (
            <Button size="sm" variant="secondary" icon="contact_mail" onClick={() => setOpen("contact")}>
              Customer email / phone
            </Button>
          )}
          <Button size="sm" variant="secondary" icon="redeem" onClick={() => setOpen("reward")}>
            Discount or credit
          </Button>
        </div>
      )}
      {open === "cancel" && <OrderCancelDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "refund" && <OrderRefundDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "address" && <OrderAddressDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "duplicate" && <OrderDuplicateDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "edit" && <OrderEditItemsDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "return" && <OrderReturnDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "note" && <OrderNoteTagsDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "hold" && <OrderHoldDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "contact" && <OrderContactDialog order={order} ticketId={ticketId} onClose={close} />}
      {open === "reward" && <OrderRewardDialog order={order} ticketId={ticketId} onClose={close} />}
    </>
  );
}
