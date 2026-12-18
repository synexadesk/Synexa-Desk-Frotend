export type ChannelType =
  | "instagram"
  | "facebook"
  | "tiktok"
  | "whatsapp"
  | "shopify"
  | "messenger"
  | "email"
  | "web"
  | "sms"
  | "telegram"
  | "line"
  | "api";

// ---------- Tickets ----------

export type TicketStatus = "new" | "open" | "pending" | "on_hold" | "solved" | "closed";
export type TicketPriority = "low" | "normal" | "high" | "urgent";
export type TicketType = "question" | "problem" | "incident" | "task";

export interface Ticket {
  id: string;
  number: number; // shown as #1042
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  type: TicketType;
  customerId: string;
  channel: ChannelType;
  inboxId?: string; // the inbox it came in through
  assignee: string; // "" means unassigned
  team: string;
  tags: string[];
  orderNumber?: string;
  replyState?: "needs_reply" | "awaiting" | "resolved" | "ai_pending" | null; // whose turn it is (the card colour)
  slaDueAt?: string; // the next reply (first or next) is due at this time
  resolutionDueAt?: string; // must be solved by this time
  slaPolicy?: { id: string; name: string }; // Settings → SLA policy of this ticket
  slaPolicyId?: string; // only used to change it: "" = remove
  widgetConversationId?: string; // only for tickets that came from the Shopify web widget
  createdAt: string;
  updatedAt: string;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  // customer = customer wrote it
  // agent    = public reply (customer sees it)
  // note     = internal note (only the team sees it)
  // ai       = AI suggested reply
  // draft    = Captain reply waiting for review (Captain → Settings → Review replies before sending)
  // event    = system line, e.g. "Status changed to Pending"
  kind: "customer" | "agent" | "note" | "ai" | "draft" | "event";
  author: string;
  text: string;
  createdAt: string;
  draft?: DraftReview; // only for kind "draft"
  deliveryStatus?: "sending" | "sent" | "delivered" | "read" | "failed"; // replies only
  error?: string; // why a reply failed
  attachments?: MessageFile[]; // files sent with the message
  sentBy?: string; // replies only: "Sent by Alex Mercer", "Sent by AI", "AI draft · approved by Alex Mercer"
}

export interface MessageFile {
  id: string;
  name: string;
  contentType: string; // "image/png", "application/pdf"…
  size: number; // bytes
  url: string; // a signed link that opens the file (works for 7 days)
}

export interface DraftReview {
  status: "waiting" | "sent" | "discarded" | "replaced";
  reviewerId: string; // agent id, or "anyone"
  decidedBy?: string;
  decidedAt?: string;
}

// ---------- Customers & Shopify ----------

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  isVip?: boolean;
  totalSpent: number;
  orders: ShopifyOrder[];
  orderGroups?: OrderGroup[]; // the same orders, one group per email of the customer
}

/** The orders of one email of the customer */
export interface OrderGroup {
  email: string;
  isDefault: boolean; // the email the customer chose to be looked up first
  verified: boolean; // Shopify has an order for this email
  orders: ShopifyOrder[];
}

export interface ShopifyOrderItem {
  id: string; // the line in the order
  variantId?: string;
  title: string;
  quantity: number;
  price: string;
}

export interface ShopifyAddress {
  firstName?: string;
  lastName?: string;
  address1?: string;
  address2?: string;
  city?: string;
  province?: string;
  zip?: string;
  countryCode?: string;
  phone?: string;
}

export interface ShopifyOrder {
  id: string;
  canChange?: boolean; // this person may cancel, refund … (administrator, or a role with "order_manage")
  paidOnline?: boolean; // false = e.g. cash on delivery: no money moves by itself
  shippingAmount?: number;
  shippingAddress?: ShopifyAddress;
  items?: ShopifyOrderItem[];
  tags?: string[]; // the order's tags in Shopify
  note?: string; // the order's note in Shopify
  orderNumber: string;
  title: string;
  price: number;
  currency: string;
  status: "SHIPPED" | "DELIVERED" | "PROCESSING" | "CANCELLED";
  trackingCode?: string;
  trackingProvider?: string;
  deliveredDate?: string;
}

export * from "./comment-review";
export * from "./captain";
export * from "./settings";
export * from "./contacts";
