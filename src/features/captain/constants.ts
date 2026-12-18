import type { Assistant, AudienceCondition, DocumentStatus } from "@/types";

// The 7 built-in tools Captain can use (same list as Chatwoot).
// In Scenarios you type "@" to insert one into "How to handle".
export const BUILT_IN_TOOLS = [
  { id: "add_contact_note", title: "Add Contact Note", description: "Add a note to a contact profile" },
  { id: "add_private_note", title: "Add Private Note", description: "Add a private note to a conversation (internal only)" },
  { id: "update_priority", title: "Update Priority", description: "Update conversation priority level" },
  { id: "add_label_to_conversation", title: "Add Label to Conversation", description: "Add a label to a conversation" },
  { id: "faq_lookup", title: "FAQ Lookup", description: "Search FAQ responses using semantic similarity" },
  { id: "resolve_conversation", title: "Resolve Conversation", description: "Resolve a conversation when the issue has been addressed" },
  { id: "handoff", title: "Handoff to Human", description: "Hand off the conversation to a human agent" },
];

export const PAGE_SIZE = 25;
export const TOOL_SOFT_LIMIT = 10; // more tools = Captain picks the wrong one more often
export const PDF_MAX_MB = 10;

// ---------- examples you can add with one click ----------

export const EXAMPLE_GUARDRAILS = [
  "Block queries that share or request sensitive personal information (e.g. passwords, bank details or CNIC numbers).",
  "Reject queries that include offensive, discriminatory, or threatening language.",
  "Do not discuss politics, religion or competitor brands.",
];

export const EXAMPLE_GUIDELINES = [
  "Keep replies short: 2-3 sentences, friendly and clear.",
  "Reply in Roman Urdu if the customer writes in Roman Urdu.",
  "Always show prices in Rs. and never promise an exact delivery date.",
];

export const EXAMPLE_SCENARIOS = [
  {
    title: "Wholesale buyer",
    description: "Customer wants to buy in bulk (10 or more pieces) for a shop or boutique",
    instruction:
      "Ask how many pieces they need and which products. Then:\n1. Save the details with [Add Private Note](tool://add_private_note)\n2. Tag it with [Add Label to Conversation](tool://add_label_to_conversation) as \"wholesale\"\n3. Tell them our sales team will share wholesale prices and [Handoff to Human](tool://handoff)",
  },
  {
    title: "Damaged or wrong item",
    description: "Customer received a torn, damaged or wrong product",
    instruction:
      "Say sorry and ask for the order number and a photo. Raise the priority with [Update Priority](tool://update_priority), then [Handoff to Human](tool://handoff) so the returns team can arrange a replacement.",
  },
  {
    title: "Order status question",
    description: "Customer asks where their order is",
    instruction:
      "Ask for the order number. Check the FAQs with [FAQ Lookup](tool://faq_lookup) for delivery times and reply. If the customer is happy, [Resolve Conversation](tool://resolve_conversation).",
  },
];

// ---------- settings options ----------

export const INACTIVITY_MODES = [
  { id: "disabled", label: "Wait for the customer", description: "Captain does not resolve the conversation. Captain can still hand it off if the customer asks." },
  { id: "always", label: "Always resolve", description: "Captain resolves every conversation after the selected time." },
  { id: "review", label: "Let Captain review it (recommended)", description: "Captain decides whether to resolve the conversation or hand it off." },
] as const;

export const SCHEDULE_OPTIONS = [
  { id: "always", label: "Anytime", description: "Captain responds to every conversation, regardless of time." },
  { id: "business_hours", label: "During business hours", description: "Captain responds only within each inbox's business hours." },
  { id: "outside_business_hours", label: "Outside business hours", description: "Captain responds only when each inbox is closed." },
] as const;

export const AUDIENCE_ATTRIBUTES: { id: AudienceCondition["attribute"]; label: string; group: string }[] = [
  { id: "browser_language", label: "Browser language", group: "Conversation" },
  { id: "conversation_language", label: "First message language", group: "Conversation" },
  { id: "logged_in", label: "Logged-in user", group: "Contact attributes" },
  { id: "email", label: "Email", group: "Contact attributes" },
  { id: "name", label: "Name", group: "Contact attributes" },
  { id: "city", label: "City", group: "Contact attributes" },
];

export const AUDIENCE_OPERATORS = [
  { id: "equal_to", label: "Equal to" },
  { id: "not_equal_to", label: "Not equal to" },
  { id: "contains", label: "Contains" },
] as const;

// ---------- documents ----------

export const DOCUMENT_STATUS_LABEL: Record<DocumentStatus, string> = {
  updated: "Updated",
  needs_update: "Needs update",
  updating: "Updating",
  failed: "Failed",
};

// ---------- new assistant ----------

export function newAssistantDefaults(): Omit<Assistant, "id" | "name" | "description" | "productName"> {
  return {
    instructions: "",
    handoffMessage: "Let me connect you with someone from our team. They'll reply here shortly.",
    resolutionMessage: "Glad I could help! This conversation is now closed. Message us anytime.",
    features: { conversationFaqs: true, memories: false, citations: true, contactAttributes: true },
    inactivity: { mode: "review", minutes: 60, sendResolutionMessage: true },
    audience: { mode: "everyone", match: "all", conditions: [] },
    schedule: "always",
    review: { enabled: false, reviewerId: "agent-alex" },
    emailSignature: "",
    guardrails: [],
    guidelines: [],
  };
}
