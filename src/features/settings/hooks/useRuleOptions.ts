import { useAgents } from "./useAgents";
import { useLabels } from "./useLabels";
import { useSlaPolicies } from "./useSlaPolicies";
import { useTeams } from "./useTeams";

// What automation rules and macros can check (conditions) and do (actions).
// The screens show names ("Billing"); the backend saves ids. toId / toName switch between them.

export interface RuleOption {
  id: string;
  label: string;
  options?: string[]; // pick from a list (no options = free text)
  noValue?: boolean; // action needs no value, e.g. "Resolve ticket"
}

export const EVENTS = [
  { id: "ticket_created", label: "Ticket created" },
  { id: "ticket_updated", label: "Ticket updated" },
  { id: "message_created", label: "Customer sends a message" },
  { id: "ticket_opened", label: "Ticket reopened" },
] as const;

export const OPERATORS = [
  { id: "equal_to", label: "Equal to" },
  { id: "not_equal_to", label: "Not equal to" },
  { id: "contains", label: "Contains" },
] as const;

const STATUSES = ["new", "open", "pending", "on_hold", "solved", "closed"];
const PRIORITIES = ["low", "normal", "high", "urgent"];
const CHANNELS = ["whatsapp", "instagram", "messenger", "web", "email", "shopify", "sms", "telegram", "tiktok"];

// Which Settings list a condition / action value comes from
const LIST_OF: Record<string, "agents" | "teams" | "labels" | "sla"> = {
  assignee: "agents",
  assign_agent: "agents",
  team: "teams",
  assign_team: "teams",
  label: "labels",
  add_label: "labels",
  add_sla: "sla",
};

// The Shopify actions of a macro. They work on the customer's LAST order and are only for people who may change orders.
// The backend keeps their settings as small JSON texts; the screens show plain choices.
const SHOPIFY_CHOICES: Record<string, { label: string; json: string }[]> = {
  shopify_cancel_last_order: [
    { label: "Put items back in stock, no email", json: '{"restock":true,"notify":false}' },
    { label: "Put items back in stock, email the customer", json: '{"restock":true,"notify":true}' },
    { label: "Do not restock, no email", json: '{"restock":false,"notify":false}' },
    { label: "Do not restock, email the customer", json: '{"restock":false,"notify":true}' },
  ],
  shopify_duplicate_last_order: [
    { label: "Free replacement (paid), no invoice", json: '{"paid":true,"invoice":false}' },
    { label: "Free replacement (paid), email the invoice", json: '{"paid":true,"invoice":true}' },
    { label: "Payment pending, email the invoice", json: '{"paid":false,"invoice":true}' },
    { label: "Payment pending, no invoice", json: '{"paid":false,"invoice":false}' },
  ],
  shopify_refund_last_order_shipping: [
    { label: "No email", json: '{"notify":false}' },
    { label: "Email the customer", json: '{"notify":true}' },
  ],
  shopify_hold_last_order: [
    { label: "Waiting for the correct address", json: '{"reason":"INCORRECT_ADDRESS"}' },
    { label: "Waiting for the payment", json: '{"reason":"AWAITING_PAYMENT"}' },
    { label: "Waiting for items to come back", json: '{"reason":"AWAITING_RETURN_ITEMS"}' },
    { label: "An item is out of stock", json: '{"reason":"INVENTORY_OUT_OF_STOCK"}' },
    { label: "Another reason", json: '{"reason":"OTHER"}' },
  ],
  shopify_return_last_order: [
    { label: "Everything that shipped: size too small", json: '{"reason":"SIZE_TOO_SMALL"}' },
    { label: "Everything that shipped: size too large", json: '{"reason":"SIZE_TOO_LARGE"}' },
    { label: "Everything that shipped: defective or damaged", json: '{"reason":"DEFECTIVE"}' },
    { label: "Everything that shipped: wrong item", json: '{"reason":"WRONG_ITEM"}' },
    { label: "Everything that shipped: changed their mind", json: '{"reason":"UNWANTED"}' },
  ],
  shopify_discount_last_order: [
    { label: "10% off, works for 14 days", json: '{"percent":10,"days":14}' },
    { label: "15% off, works for 14 days", json: '{"percent":15,"days":14}' },
    { label: "20% off, works for 14 days", json: '{"percent":20,"days":14}' },
    { label: "30% off, works for 14 days", json: '{"percent":30,"days":14}' },
  ],
};

// Shopify actions whose setting is one number the agent types, kept as {"amount": 500}
const AMOUNT_ACTIONS = ["shopify_partial_refund_last_order", "shopify_credit_last_order"];
const SAME_JSON = (a: string, b: string) => {
  try {
    return JSON.stringify(JSON.parse(a)) === JSON.stringify(JSON.parse(b));
  } catch {
    return false;
  }
};

export function useRuleOptions() {
  const { agents } = useAgents();
  const { teams } = useTeams();
  const { labels } = useLabels();
  const { policies } = useSlaPolicies();
  const lists = {
    agents: agents.map((a) => ({ id: a.id, name: a.name })),
    teams: teams.map((t) => ({ id: t.id, name: t.name })),
    labels: labels.map((l) => ({ id: l.id, name: l.title })),
    sla: policies.map((p) => ({ id: p.id, name: p.name })),
  };
  const names = (list: keyof typeof lists) => lists[list].map((item) => item.name);

  const conditions: RuleOption[] = [
    { id: "message", label: "Message text" },
    { id: "subject", label: "Subject" },
    { id: "status", label: "Status", options: STATUSES },
    { id: "priority", label: "Priority", options: PRIORITIES },
    { id: "channel", label: "Channel", options: CHANNELS },
    { id: "team", label: "Team", options: names("teams") },
    { id: "assignee", label: "Assignee", options: names("agents") },
    { id: "label", label: "Label", options: names("labels") },
  ];

  const actions: RuleOption[] = [
    { id: "assign_agent", label: "Assign to agent", options: names("agents") },
    { id: "assign_team", label: "Assign to team", options: names("teams") },
    { id: "add_label", label: "Add label", options: names("labels") },
    { id: "set_priority", label: "Change priority", options: PRIORITIES },
    { id: "set_status", label: "Change status", options: STATUSES },
    { id: "add_sla", label: "Add SLA policy", options: names("sla") },
    { id: "send_message", label: "Send a message" },
    { id: "add_note", label: "Add private note" },
    { id: "resolve", label: "Resolve ticket", noValue: true },
  ];

  // Macros can also change the customer's last Shopify order (automation rules cannot)
  const macroActions: RuleOption[] = [
    ...actions,
    { id: "shopify_cancel_last_order", label: "Shopify: cancel last order", options: SHOPIFY_CHOICES.shopify_cancel_last_order.map((c) => c.label) },
    { id: "shopify_duplicate_last_order", label: "Shopify: duplicate last order", options: SHOPIFY_CHOICES.shopify_duplicate_last_order.map((c) => c.label) },
    { id: "shopify_edit_last_order_address", label: "Shopify: edit last order's address (typed when you run it)", noValue: true },
    { id: "shopify_refund_last_order_shipping", label: "Shopify: refund last order's shipping", options: SHOPIFY_CHOICES.shopify_refund_last_order_shipping.map((c) => c.label) },
    { id: "shopify_partial_refund_last_order", label: "Shopify: partially refund last order (amount)" },
    { id: "shopify_note_last_order", label: "Shopify: add a note to last order (type the note)" },
    { id: "shopify_tag_last_order", label: "Shopify: add tags to last order (separate with commas)" },
    { id: "shopify_hold_last_order", label: "Shopify: hold shipping of last order", options: SHOPIFY_CHOICES.shopify_hold_last_order.map((c) => c.label) },
    { id: "shopify_release_last_order", label: "Shopify: release the hold on last order", noValue: true },
    { id: "shopify_return_last_order", label: "Shopify: start a return for last order", options: SHOPIFY_CHOICES.shopify_return_last_order.map((c) => c.label) },
    { id: "shopify_discount_last_order", label: "Shopify: give a discount code", options: SHOPIFY_CHOICES.shopify_discount_last_order.map((c) => c.label) },
    { id: "shopify_credit_last_order", label: "Shopify: add store credit (amount)" },
  ];

  /** "Billing" → the team's id (values that are not from a list stay as they are) */
  const toId = (key: string, value: string) => {
    if (SHOPIFY_CHOICES[key]) return SHOPIFY_CHOICES[key].find((c) => c.label === value)?.json ?? value;
    if (AMOUNT_ACTIONS.includes(key)) return value.trim() && Number(value) > 0 ? JSON.stringify({ amount: Number(value) }) : value; // "500" → {"amount":500}
    const list = LIST_OF[key];
    return list ? (lists[list].find((item) => item.name === value)?.id ?? value) : value;
  };

  /** The team's id → "Billing" */
  const toName = (key: string, value: string) => {
    if (SHOPIFY_CHOICES[key]) return SHOPIFY_CHOICES[key].find((c) => SAME_JSON(c.json, value))?.label ?? value;
    if (AMOUNT_ACTIONS.includes(key)) {
      try {
        return String(JSON.parse(value).amount ?? value);
      } catch {
        return value;
      }
    }
    const list = LIST_OF[key];
    return list ? (lists[list].find((item) => item.id === value)?.name ?? value) : value;
  };

  return { conditions, actions, macroActions, toId, toName };
}

// "Assign to team: Billing"
export function describeAction(actions: RuleOption[], type: string, value: string) {
  const action = actions.find((a) => a.id === type);
  if (!action) return type;
  return action.noValue ? action.label : `${action.label}: ${value}`;
}
