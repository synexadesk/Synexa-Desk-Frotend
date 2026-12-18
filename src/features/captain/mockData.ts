import type { Assistant, CaptainDocument, CustomTool, Faq, FaqSuggestion, Scenario } from "@/types";
import { EXAMPLE_GUARDRAILS, EXAMPLE_GUIDELINES, EXAMPLE_SCENARIOS, newAssistantDefaults } from "./constants";

// Demo data until the backend is connected.
// ago(30) = 30 minutes ago
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const DAY = 24 * 60;

export const MOCK_ASSISTANTS: Assistant[] = [
  {
    id: "asst-helper",
    name: "ABC Fashion Helper",
    description: "Answers product, size, price and delivery questions.",
    productName: "ABC Fashion online store",
    ...newAssistantDefaults(),
    instructions:
      "You are ABC Fashion's support assistant. Be warm and short. Answer only from the documents and FAQs. Prices are in Rs. If you are not sure, hand off to a human.",
    guardrails: EXAMPLE_GUARDRAILS.map((content, i) => ({ id: `gr-${i}`, content })),
    guidelines: EXAMPLE_GUIDELINES.slice(0, 2).map((content, i) => ({ id: `gl-${i}`, content })),
  },
  {
    id: "asst-orders",
    name: "Order Desk Bot",
    description: "Handles order status and return requests by email.",
    productName: "ABC Fashion orders",
    ...newAssistantDefaults(),
    features: { conversationFaqs: false, memories: false, citations: false, contactAttributes: true },
    inactivity: { mode: "disabled", minutes: 60, sendResolutionMessage: false },
    review: { enabled: true, reviewerId: "agent-alex" },
    emailSignature: "<p>Order Desk · <b>ABC Fashion</b><br>support@abcfashion.pk</p>",
  },
];

export const MOCK_DOCUMENTS: CaptainDocument[] = [
  {
    id: "doc-shipping", assistantId: "asst-helper", name: "Shipping policy", sourceType: "url", url: "https://abcfashion.pk/policies/shipping",
    status: "updated", usedInConversations: 42, createdAt: ago(20 * DAY), updatedAt: ago(2 * DAY),
    content: "Shipping policy. We deliver all over Pakistan with TCS in 2-4 working days. Delivery is free on orders above Rs. 3,000; below that it costs Rs. 250. Cash on delivery is available in all cities. Orders placed before 2 PM ship the same day.",
  },
  {
    id: "doc-returns", assistantId: "asst-helper", name: "Returns & exchange", sourceType: "url", url: "https://abcfashion.pk/policies/returns",
    status: "updated", usedInConversations: 27, createdAt: ago(20 * DAY), updatedAt: ago(2 * DAY),
    content: "Returns and exchange. You can exchange or return an item within 7 days of delivery if the tags are still on. We arrange a free TCS pickup. Refunds are sent to your bank account within 5 working days.",
  },
  {
    id: "doc-size", assistantId: "asst-helper", name: "Size guide", sourceType: "url", url: "https://abcfashion.pk/pages/size-guide",
    status: "needs_update", usedInConversations: 15, createdAt: ago(40 * DAY), updatedAt: ago(35 * DAY),
    content: "Size guide. Hoodies run true to size. If you are between sizes, pick the bigger size. Sizes go from S to XL. Shirts are slim fit.",
  },
  {
    id: "doc-sale", assistantId: "asst-helper", name: "", sourceType: "url", url: "https://abcfashion.pk/pages/11-11-sale-terms",
    status: "failed", failReason: "Page not found", usedInConversations: 0, createdAt: ago(3 * DAY), updatedAt: ago(3 * DAY),
    content: "",
  },
  {
    id: "doc-care", assistantId: "asst-helper", name: "Fabric care guide", sourceType: "pdf", url: "fabric-care-guide.pdf", fileSizeMb: 1.4,
    status: null, usedInConversations: 6, createdAt: ago(10 * DAY), updatedAt: ago(10 * DAY),
    content: "Fabric care guide. Wash lawn suits in cold water and dry in the shade. Do not bleach. Iron embroidered parts inside out. Fleece hoodies can go in the machine on a gentle cycle.",
  },
  {
    id: "doc-order-help", assistantId: "asst-orders", name: "Order help", sourceType: "url", url: "https://abcfashion.pk/pages/order-help",
    status: "updated", usedInConversations: 18, createdAt: ago(15 * DAY), updatedAt: ago(1 * DAY),
    content: "Order help. Track your order with the TCS tracking number we send by SMS. Orders ship within 24 hours. To cancel an order, reply before it ships.",
  },
];

export const MOCK_FAQS: Faq[] = [
  { id: "faq-1", assistantId: "asst-helper", question: "Do you offer cash on delivery?", answer: "Yes! Cash on delivery is available in all cities of Pakistan.", source: { type: "document", documentId: "doc-shipping" }, usedInConversations: 0, updatedAt: ago(2 * DAY) },
  { id: "faq-2", assistantId: "asst-helper", question: "How long does delivery take?", answer: "Delivery takes 2-4 working days with TCS. Orders placed before 2 PM ship the same day.", source: { type: "document", documentId: "doc-shipping" }, usedInConversations: 0, updatedAt: ago(2 * DAY) },
  { id: "faq-3", assistantId: "asst-helper", question: "Is delivery free?", answer: "Delivery is free on orders above Rs. 3,000. Below that it costs Rs. 250.", source: { type: "document", documentId: "doc-shipping" }, usedInConversations: 0, updatedAt: ago(2 * DAY) },
  { id: "faq-4", assistantId: "asst-helper", question: "Can I exchange my size?", answer: "Yes, within 7 days of delivery if the tags are still on. We arrange a free TCS pickup.", source: { type: "document", documentId: "doc-returns" }, usedInConversations: 0, updatedAt: ago(2 * DAY) },
  { id: "faq-5", assistantId: "asst-helper", question: "When will I get my refund?", answer: "Refunds reach your bank account within 5 working days after we receive the item.", source: { type: "document", documentId: "doc-returns" }, usedInConversations: 0, updatedAt: ago(2 * DAY) },
  { id: "faq-6", assistantId: "asst-helper", question: "Do you have a physical store?", answer: "We are online only for now, but you can try sizes at our Lahore pop-up every Saturday.", source: { type: "manual", userName: "Alex Mercer" }, usedInConversations: 9, updatedAt: ago(5 * DAY) },
  { id: "faq-7", assistantId: "asst-helper", question: "My order arrived in the wrong size, what do I do?", answer: "Sorry about that! Share your order number and we'll ship the right size and pick up the wrong one for free.", source: { type: "conversation", ticketNumber: 1021 }, usedInConversations: 0, updatedAt: ago(4 * DAY) },
  { id: "faq-8", assistantId: "asst-helper", question: "How should I wash a lawn suit?", answer: "Wash in cold water and dry in the shade. Do not bleach, and iron embroidery inside out.", source: { type: "document", documentId: "doc-care" }, usedInConversations: 0, updatedAt: ago(10 * DAY) },
  { id: "faq-9", assistantId: "asst-orders", question: "How do I track my order?", answer: "Use the TCS tracking number we sent you by SMS.", source: { type: "document", documentId: "doc-order-help" }, usedInConversations: 0, updatedAt: ago(1 * DAY) },
];

export const MOCK_SUGGESTIONS: FaqSuggestion[] = [
  { id: "sug-1", assistantId: "asst-helper", question: "Do you deliver to Quetta and Gilgit?", answer: "Yes, we deliver all over Pakistan including Quetta and Gilgit. Far areas can take 4-6 working days.", language: "EN", ticketNumbers: [1037, 1039, 1041, 1035], createdAt: ago(3 * 60) },
  { id: "sug-2", assistantId: "asst-helper", question: "Kya hoodie ka size chhota aata hai?", answer: "Nahi, hoodies true to size hain. Agar aap do sizes ke beech hain to bara size lein.", language: "UR", ticketNumbers: [1041, 1036], createdAt: ago(8 * 60) },
  { id: "sug-3", assistantId: "asst-helper", question: "Can I change my delivery address after ordering?", answer: "Yes, if the order has not shipped yet. Send us the new address with your order number.", language: "EN", ticketNumbers: [1038], createdAt: ago(1 * DAY) },
];

export const MOCK_SCENARIOS: Scenario[] = EXAMPLE_SCENARIOS.slice(0, 2).map((s, i) => ({
  ...s,
  id: `sc-${i}`,
  assistantId: "asst-helper",
  enabled: true,
}));

const emptyTool = {
  authType: "none" as const,
  authConfig: {},
  requireEmailVerification: false,
  headers: [],
  requestTemplate: "",
  responseTemplate: "",
};

export const MOCK_TOOLS: CustomTool[] = [
  {
    ...emptyTool,
    id: "tool-order", assistantId: "asst-helper", title: "Order Lookup", description: "Looks up order details by order number",
    method: "GET", endpointUrl: "https://api.abcfashion.pk/orders/{{ order_number }}",
    authType: "bearer", authConfig: { token: "sk_live_••••••" }, requireEmailVerification: true,
    parameters: [{ name: "order_number", type: "string", description: "The order number, e.g. 4821", required: true }],
    responseTemplate: "Order {{ order_number }} status: {{ status }}", enabled: true,
  },
  {
    ...emptyTool,
    id: "tool-tcs", assistantId: "asst-helper", title: "TCS Tracking", description: "Gets the latest courier status from a tracking number",
    method: "GET", endpointUrl: "https://api.tcs.com.pk/track/{{ tracking_id }}",
    parameters: [{ name: "tracking_id", type: "string", description: "TCS tracking number", required: true }],
    enabled: true,
  },
  {
    ...emptyTool,
    id: "tool-return", assistantId: "asst-orders", title: "Create Return", description: "Creates a return request for an order",
    method: "POST", endpointUrl: "https://api.abcfashion.pk/returns", requireEmailVerification: true,
    parameters: [{ name: "order_number", type: "string", description: "Order to return", required: true }, { name: "reason", type: "string", description: "Why the customer is returning it", required: false }],
    requestTemplate: '{\n  "order": "{{ order_number }}",\n  "reason": "{{ reason }}"\n}', enabled: false,
  },
];
