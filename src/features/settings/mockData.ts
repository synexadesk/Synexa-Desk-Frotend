import type {
  AccountSettings,
  AssignmentPolicy,
  AuditLog,
  AutomationRule,
  CannedResponse,
  CustomAttribute,
  CustomRole,
  Label,
  Macro,
  MessageTemplate,
  SettingsAgent,
  SlaPolicy,
  Team,
} from "@/types";

// Demo data until the backend is connected. Agent and team names match the Tickets demo data.
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

export const MOCK_ACCOUNT: AccountSettings = {
  name: "ABC Fashion",
  language: "English",
  supportEmail: "support@abcfashion.pk",
  currency: "Rs. (PKR)",
  autoResolveDays: 7,
  autoResolveMessage: "We're closing this conversation as we haven't heard back. Message us anytime!",
  urgentAudioAlert: true,
  continuityViaEmail: true,
  audioTranscription: false,
  accountId: 2,
  requiredAttributes: [],
  sso: { enabled: false, ssoUrl: "", certificate: "" },
};

export const MOCK_AGENTS: SettingsAgent[] = [
  { id: "agent-alex", name: "Alex Mercer", email: "alex@abcfashion.pk", role: "administrator", availability: "online", verified: true },
  { id: "agent-ali", name: "Ali Hassan", email: "ali@abcfashion.pk", role: "agent", availability: "busy", verified: true },
  { id: "agent-sara", name: "Sara Iqbal", email: "sara@abcfashion.pk", role: "agent", availability: "online", verified: true },
  { id: "agent-usman", name: "Usman Ali", email: "usman@abcfashion.pk", role: "agent", availability: "offline", verified: true },
  { id: "agent-hira", name: "Hira Shah", email: "hira@abcfashion.pk", role: "agent", availability: "offline", verified: false },
];

export const MOCK_TEAMS: Team[] = [
  { id: "team-support", name: "Support", description: "General questions and first replies", allowAutoAssign: true, agentIds: ["agent-alex", "agent-ali", "agent-sara"] },
  { id: "team-shipping", name: "Shipping", description: "Deliveries, tracking and address changes", allowAutoAssign: true, agentIds: ["agent-alex", "agent-sara"] },
  { id: "team-returns", name: "Returns", description: "Exchanges, returns and damaged items", allowAutoAssign: true, agentIds: ["agent-ali"] },
  { id: "team-billing", name: "Billing", description: "Payments and refunds", allowAutoAssign: false, agentIds: ["agent-usman"] },
  { id: "team-sales", name: "Sales", description: "Pre-sale and wholesale questions", allowAutoAssign: true, agentIds: ["agent-hira", "agent-alex"] },
];

export const MOCK_LABELS: Label[] = [
  { id: "label-shipping", title: "shipping", description: "Delivery and tracking questions", color: "#2a78d6", showInSidebar: true },
  { id: "label-returns", title: "returns", description: "Exchanges and returns", color: "#eb6834", showInSidebar: true },
  { id: "label-billing", title: "billing", description: "Payment problems and refunds", color: "#e34948", showInSidebar: true },
  { id: "label-presale", title: "presale", description: "Questions before buying", color: "#1baf7a", showInSidebar: false },
  { id: "label-vip", title: "vip", description: "Top customers", color: "#6250d6", showInSidebar: true },
  { id: "label-ai-review", title: "ai-review", description: "Captain drafts waiting for review", color: "#c98a10", showInSidebar: true },
];

export const MOCK_ATTRIBUTES: CustomAttribute[] = [
  { id: "attr-tier", model: "contact", displayName: "Customer tier", key: "customer_tier", type: "list", values: ["Bronze", "Silver", "Gold"], description: "Loyalty level" },
  { id: "attr-city", model: "contact", displayName: "City", key: "city", type: "text", values: [], description: "Delivery city" },
  { id: "attr-birthday", model: "contact", displayName: "Birthday", key: "birthday", type: "date", values: [], description: "For birthday discounts" },
  { id: "attr-order", model: "conversation", displayName: "Order number", key: "order_number", type: "text", values: [], description: "Shopify order number" },
  { id: "attr-refund", model: "conversation", displayName: "Refund amount", key: "refund_amount", type: "number", values: [], description: "In Rs." },
  { id: "attr-gift", model: "conversation", displayName: "Gift wrap", key: "gift_wrap", type: "checkbox", values: [], description: "Customer asked for gift wrapping" },
];

export const MOCK_AUTOMATIONS: AutomationRule[] = [
  {
    id: "auto-payment", name: "Payment problems go to Billing", description: "Urgent + Billing team when a new ticket mentions payment",
    event: "ticket_created", match: "any",
    conditions: [{ attribute: "message", operator: "contains", value: "payment" }, { attribute: "message", operator: "contains", value: "refund" }],
    actions: [{ type: "assign_team", value: "Billing" }, { type: "set_priority", value: "urgent" }, { type: "add_label", value: "billing" }],
    enabled: true, createdAt: ago(20 * 24 * 60),
  },
  {
    id: "auto-instagram", name: "Tag Instagram tickets", description: "Adds the presale label to new Instagram tickets",
    event: "ticket_created", match: "all",
    conditions: [{ attribute: "channel", operator: "equal_to", value: "instagram" }],
    actions: [{ type: "add_label", value: "presale" }],
    enabled: false, createdAt: ago(6 * 24 * 60),
  },
];

export const MOCK_MACROS: Macro[] = [
  {
    id: "macro-delay", name: "Courier delay apology", visibility: "public",
    actions: [
      { type: "add_label", value: "shipping" },
      { type: "send_message", value: "Sorry for the delay! TCS has your parcel and it will reach you within 2 working days." },
      { type: "set_status", value: "pending" },
    ],
  },
  {
    id: "macro-billing", name: "Escalate to Billing", visibility: "personal",
    actions: [{ type: "assign_team", value: "Billing" }, { type: "set_priority", value: "high" }, { type: "add_note", value: "Payment issue — please check the gateway." }],
  },
];

export const MOCK_CANNED: CannedResponse[] = [
  { id: "cr-tracking", shortCode: "tracking", content: "You can track your order with the TCS tracking number we sent you by SMS." },
  { id: "cr-exchange", shortCode: "exchange", content: "You can exchange any item within 7 days of delivery if the tags are still on. We arrange a free pickup." },
  { id: "cr-cod", shortCode: "cod", content: "Yes, cash on delivery is available in all cities of Pakistan." },
  { id: "cr-thanks", shortCode: "thanks", content: "Thank you for shopping with ABC Fashion! Let us know if you need anything else. 💛" },
];

export const MOCK_SLA: SlaPolicy[] = [
  { id: "sla-standard", name: "Standard", description: "Everyday tickets", firstResponseMinutes: 60, nextResponseMinutes: 120, resolutionMinutes: 1440, businessHoursOnly: true },
  { id: "sla-vip", name: "VIP customers", description: "Gold tier and urgent tickets", firstResponseMinutes: 15, nextResponseMinutes: 30, resolutionMinutes: 240, businessHoursOnly: false },
];

export const MOCK_AUDIT: AuditLog[] = [
  { id: "log-1", actor: "Alex Mercer", action: 'Created automation rule "Payment problems go to Billing"', createdAt: ago(20 * 24 * 60) },
  { id: "log-2", actor: "Alex Mercer", action: 'Created team "Sales"', createdAt: ago(9 * 24 * 60) },
  { id: "log-3", actor: "Alex Mercer", action: "Invited agent Hira Shah", createdAt: ago(2 * 24 * 60) },
  { id: "log-4", actor: "Alex Mercer", action: 'Updated SLA policy "VIP customers"', createdAt: ago(5 * 60) },
];

export const MOCK_ASSIGNMENT: AssignmentPolicy[] = [
  { id: "policy-chat", name: "Chats: take turns", method: "round_robin", agentCapacity: 10, inboxIds: ["inbox-whatsapp", "inbox-instagram", "inbox-web"], enabled: true },
  { id: "policy-email", name: "Email: least busy first", method: "balanced", agentCapacity: 15, inboxIds: ["inbox-email"], enabled: false },
];

export const MOCK_TEMPLATES: MessageTemplate[] = [
  { id: "tpl-shipped", name: "order_shipped", inboxId: "inbox-whatsapp", category: "utility", language: "English", body: "Hi {{1}}, your order {{2}} has shipped! Track it here: {{3}}", status: "approved" },
  { id: "tpl-cart", name: "cart_reminder", inboxId: "inbox-whatsapp", category: "marketing", language: "English", body: "Hi {{1}}, you left something in your cart. Use code {{2}} for 10% off today.", status: "approved" },
  { id: "tpl-feedback", name: "delivery_feedback", inboxId: "inbox-whatsapp", category: "utility", language: "Urdu", body: "{{1}}, aap ka order mil gaya? Apni rai zaroor dein.", status: "pending" },
  { id: "tpl-sale", name: "flash_sale_50", inboxId: "inbox-whatsapp", category: "marketing", language: "English", body: "FLASH SALE!!! 50% OFF EVERYTHING!!! CLICK NOW", status: "rejected" },
];

export const MOCK_ROLES: CustomRole[] = [
  { id: "role-lead", name: "Support lead", description: "Works every ticket and sees reports", permissions: ["conversation_manage", "contact_manage", "report_manage"] },
  { id: "role-reports", name: "Reports only", description: "For managers who only read numbers", permissions: ["report_manage"] },
];
