"use client";

// Shopify orders ↔ backend. OmniDesk keeps no copy of orders: every call below is answered from Shopify itself.
//   GET  /shopify/orders?contact_id=…        a customer's orders, asked from Shopify right now: one group per email of the customer
//   POST /shopify/orders/:id/cancel          cancel the order (:id is Shopify's order id)
//   POST /shopify/orders/:id/refund          refund items, shipping or an amount
//   POST /shopify/orders/:id/shipping-address  change where it is sent
//   POST /shopify/orders/:id/duplicate       a new order with the same items (a replacement)
//   POST /shopify/orders                     a brand new order for the customer
//   GET  /shopify/products?search=           products for the "New order" form
//   POST /shopify/orders/:id/note-tags       a note for the team and tags on the order
//   POST /shopify/orders/:id/hold · release-hold   the warehouse does not ship it until it is released
//   POST /shopify/orders/:id/contact         fix the customer's email / phone
//   POST /shopify/orders/:id/edit-items      change quantities / sizes, add items (preview: true = only the new total)
//   POST /shopify/orders/:id/return          return (and exchange) of items that shipped
//   POST /shopify/orders/:id/discount · store-credit   a one-time code, or money on the customer's store account
//   POST /shopify/address-from-chat          "Fill from chat": the AI reads the customer's messages and returns the address they wrote (nothing is saved)
// Only administrators (or a custom role with "order_manage") may change orders: `canChange` tells the screen.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import type { OrderGroup, ShopifyAddress, ShopifyOrder } from "@/types";

interface ApiAddress {
  first_name?: string;
  last_name?: string;
  address1?: string;
  address2?: string;
  city?: string;
  province?: string;
  zip?: string;
  country_code?: string;
  phone?: string;
}

interface ApiOrder {
  id: string;
  order_number: string;
  title: string | null;
  total: string; // "49.99"
  currency: string;
  status: "processing" | "shipped" | "delivered" | "cancelled";
  tracking_number: string | null;
  tracking_company: string | null;
  delivered_at: string | null;
  can_change: boolean;
  paid_online: boolean;
  shipping_amount: number;
  shipping_address: ApiAddress | null;
  tags?: string[];
  note?: string | null;
  items: { id: string; variant_id: string | null; title: string; quantity: number; price: string }[];
}

const toAddress = (a: ApiAddress | null): ShopifyAddress | undefined =>
  a ? { firstName: a.first_name, lastName: a.last_name, address1: a.address1, address2: a.address2, city: a.city, province: a.province, zip: a.zip, countryCode: a.country_code, phone: a.phone } : undefined;

function toOrder(o: ApiOrder): ShopifyOrder {
  return {
    id: o.id,
    orderNumber: o.order_number,
    title: o.title ?? "",
    price: Number(o.total),
    currency: o.currency,
    status: o.status.toUpperCase() as ShopifyOrder["status"],
    trackingCode: o.tracking_number ?? undefined,
    trackingProvider: o.tracking_company ?? undefined,
    deliveredDate: o.delivered_at ? new Date(o.delivered_at).toLocaleDateString() : undefined,
    canChange: o.can_change,
    paidOnline: o.paid_online,
    shippingAmount: o.shipping_amount,
    shippingAddress: toAddress(o.shipping_address),
    tags: o.tags ?? [],
    note: o.note ?? undefined,
    items: o.items.map((i) => ({ id: i.id, variantId: i.variant_id ?? undefined, title: i.title, quantity: i.quantity, price: i.price })),
  };
}

interface ApiGroup {
  email: string;
  is_default: boolean;
  default_chosen: boolean;
  verified: boolean;
  orders: ApiOrder[];
}

/** A customer's Shopify orders: one group per email of the customer, each with its orders newest first ([] while loading) */
export function useShopifyOrders(contactId?: string) {
  const query = useQuery({
    queryKey: ["shopify-orders", contactId],
    enabled: !!contactId,
    queryFn: () => apiRequest<ApiGroup[]>(`/shopify/orders?contact_id=${contactId}`),
    select: (groups): OrderGroup[] => groups.map((g) => ({ email: g.email, isDefault: g.default_chosen, verified: g.verified, orders: g.orders.map(toOrder) })),
  });
  return query.data ?? NO_GROUPS;
}
const NO_GROUPS: OrderGroup[] = [];

// ---------- What an agent does to an order ----------

/** What Shopify did, in words for the agent */
interface ActionResult {
  ok: true;
  message: string;
}

/** What "Edit items" answers: the order as it would be (the total and the lines) */
export interface EditPreview {
  currency: string;
  old_total: number;
  new_total: number;
  difference: number; // + the customer owes more, − money goes back
  items: { title: string; quantity: number }[];
}
interface EditResult extends ActionResult {
  preview: EditPreview;
}

/** The bodies are what the backend wants (snake_case). `ticket_id` makes a grey note appear in that ticket. */
export type OrderLine = { variant_id?: string; title?: string; price?: string; quantity: number };

export function useShopifyActions() {
  const queryClient = useQueryClient();
  // After Shopify said "ok": say it, and load the orders, the ticket's messages and the list again
  const done = (result: ActionResult) => {
    showSuccess(result.message);
    queryClient.invalidateQueries({ queryKey: ["shopify-orders"] });
    queryClient.invalidateQueries({ queryKey: ["messages"] });
    queryClient.invalidateQueries({ queryKey: ["tickets"] });
  };
  const run = (path: (orderId: string) => string) => ({
    mutationFn: ({ orderId, body }: { orderId: string; body: object }) => apiRequest<ActionResult>(path(orderId), { method: "POST", body }),
    onSuccess: done,
    onError: showError,
  });

  const cancel = useMutation(run((id) => `/shopify/orders/${id}/cancel`));
  const refund = useMutation(run((id) => `/shopify/orders/${id}/refund`));
  const address = useMutation(run((id) => `/shopify/orders/${id}/shipping-address`));
  const duplicate = useMutation(run((id) => `/shopify/orders/${id}/duplicate`));
  const create = useMutation({
    mutationFn: (body: object) => apiRequest<ActionResult>("/shopify/orders", { method: "POST", body }),
    onSuccess: done,
    onError: showError,
  });
  // The extra tools. Same way of working: a promise that fails when Shopify said no (the dialog stays open).
  const noteTags = useMutation(run((id) => `/shopify/orders/${id}/note-tags`));
  const hold = useMutation(run((id) => `/shopify/orders/${id}/hold`));
  const release = useMutation(run((id) => `/shopify/orders/${id}/release-hold`));
  // A new email can move the order to another email group in the panel (and rebuild its buttons): the dialog waits until the list is reloaded,
  // so the next dialog an agent opens is not closed by that reload
  const contact = useMutation({
    mutationFn: ({ orderId, body }: { orderId: string; body: object }) => apiRequest<ActionResult>(`/shopify/orders/${orderId}/contact`, { method: "POST", body }),
    onSuccess: async (result: ActionResult) => {
      showSuccess(result.message);
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      await queryClient.invalidateQueries({ queryKey: ["shopify-orders"] });
    },
    onError: showError,
  });
  const returns = useMutation(run((id) => `/shopify/orders/${id}/return`));
  const credit = useMutation(run((id) => `/shopify/orders/${id}/store-credit`));
  // These two answer with more than a message: the new total (edit) or the code (discount)
  const edit = useMutation({
    mutationFn: ({ orderId, body }: { orderId: string; body: object }) => apiRequest<EditResult>(`/shopify/orders/${orderId}/edit-items`, { method: "POST", body }),
    onSuccess: (result, { body }) => {
      if (!(body as { preview?: boolean }).preview) done(result); // a preview changes nothing: no message, no reload
    },
    onError: showError,
  });
  const discount = useMutation({
    mutationFn: ({ orderId, body }: { orderId: string; body: object }) => apiRequest<ActionResult & { code: string }>(`/shopify/orders/${orderId}/discount`, { method: "POST", body }),
    onSuccess: done,
    onError: showError,
  });

  // Each call returns a promise that fails when Shopify said no, so a dialog can stay open (the reason is shown as a message)
  return {
    cancelOrder: (orderId: string, body: object) => cancel.mutateAsync({ orderId, body }),
    refundOrder: (orderId: string, body: object) => refund.mutateAsync({ orderId, body }),
    changeAddress: (orderId: string, body: object) => address.mutateAsync({ orderId, body }),
    duplicateOrder: (orderId: string, body: object) => duplicate.mutateAsync({ orderId, body }),
    createOrder: (body: object) => create.mutateAsync(body),
    saveNoteTags: (orderId: string, body: object) => noteTags.mutateAsync({ orderId, body }),
    holdOrder: (orderId: string, body: object) => hold.mutateAsync({ orderId, body }),
    releaseOrder: (orderId: string, body: object) => release.mutateAsync({ orderId, body }),
    changeContact: (orderId: string, body: object) => contact.mutateAsync({ orderId, body }),
    editItems: (orderId: string, body: object) => edit.mutateAsync({ orderId, body }),
    returnItems: (orderId: string, body: object) => returns.mutateAsync({ orderId, body }),
    giveDiscount: (orderId: string, body: object) => discount.mutateAsync({ orderId, body }),
    giveCredit: (orderId: string, body: object) => credit.mutateAsync({ orderId, body }),
    isWorking: cancel.isPending || refund.isPending || address.isPending || duplicate.isPending || create.isPending || noteTags.isPending || hold.isPending || release.isPending || contact.isPending || edit.isPending || returns.isPending || discount.isPending || credit.isPending,
  };
}

/** The address the customer wrote in the chat, as the address form wants it ("" = not written) */
export interface ChatAddress {
  found: boolean; // at least a street and a city
  address: { first_name: string; last_name: string; address1: string; address2: string; city: string; province: string; zip: string; country_code: string; phone: string };
}

/** "Fill from chat" in the address form. It only reads: the agent checks the form and saves it. */
export function useAddressFromChat() {
  const mutation = useMutation({
    mutationFn: (ticketId: string) => apiRequest<ChatAddress>("/shopify/address-from-chat", { method: "POST", body: { ticket_id: ticketId } }),
    onError: showError,
  });
  return { readAddress: mutation.mutateAsync, isReading: mutation.isPending };
}

export interface ShopifyProduct {
  id: string;
  title: string;
  variants: { id: string; title: string; sku: string | null; price: string }[];
}

/** Products of the shop, for the "New order" form (looked up in Shopify while the dialog is open) */
export function useShopifyProducts(search: string, enabled: boolean) {
  const query = useQuery({
    queryKey: ["shopify-products", search],
    enabled,
    queryFn: () => apiRequest<ShopifyProduct[]>(`/shopify/products?search=${encodeURIComponent(search)}`),
  });
  return { products: query.data ?? [], isLoading: query.isLoading, error: query.error };
}
