import { Customer, Ticket, TicketMessage } from "@/types";

// Demo data until the backend is connected.
// ago(12) = "12 minutes ago", ago(-48) = "48 minutes from now"
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const HOUR = 60;
const DAY = 24 * HOUR;

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "cust-ahmed",
    name: "Ahmed Khan",
    email: "ahmed.khan@gmail.com",
    phone: "+92 300 8492019",
    isVip: true,
    totalSpent: 24500,
    orders: [
      { id: "ord-4821", orderNumber: "#4821", title: "Black Fleece Hoodie (L)", price: 4500, currency: "Rs.", status: "SHIPPED", trackingCode: "TCS-8829104", trackingProvider: "TCS" },
      { id: "ord-4792", orderNumber: "#4792", title: "White Heavyweight Tee", price: 2500, currency: "Rs.", status: "DELIVERED", deliveredDate: "Delivered Sep 18, 2024" },
    ],
  },
  {
    id: "cust-sara",
    name: "Sara Ahmed",
    email: "sara.ahmed@outlook.com",
    phone: "+92 321 4455667",
    totalSpent: 7200,
    orders: [
      { id: "ord-4810", orderNumber: "#4810", title: "Oversized Denim Jacket (M)", price: 5200, currency: "Rs.", status: "DELIVERED", deliveredDate: "Delivered Oct 1, 2024" },
      { id: "ord-4750", orderNumber: "#4750", title: "Vintage Washed Jeans (32)", price: 2000, currency: "Rs.", status: "DELIVERED", deliveredDate: "Delivered Aug 14, 2024" },
    ],
  },
  {
    id: "cust-hamza",
    name: "Hamza Tariq",
    email: "hamza.tariq@gmail.com",
    phone: "+92 333 9876543",
    totalSpent: 3800,
    orders: [
      { id: "ord-3920", orderNumber: "#3920", title: "Vitamin C Radiance Serum", price: 3800, currency: "Rs.", status: "DELIVERED", deliveredDate: "Delivered Sep 02, 2024" },
    ],
  },
  {
    id: "cust-ali",
    name: "Ali Raza",
    email: "ali.raza@yahoo.com",
    phone: "+92 345 1122334",
    totalSpent: 12000,
    orders: [
      { id: "ord-5102", orderNumber: "#5102", title: "Urban Minimalist Bomber Jacket", price: 6500, currency: "Rs.", status: "PROCESSING" },
    ],
  },
  {
    id: "cust-zoya",
    name: "Zoya Malik",
    email: "zoya.malik@icloud.com",
    phone: "+92 301 5566778",
    isVip: true,
    totalSpent: 15600,
    orders: [
      { id: "ord-4825", orderNumber: "#4825", title: "Silk Evening Maxi Dress (Emerald)", price: 8900, currency: "Rs.", status: "PROCESSING" },
    ],
  },
  {
    id: "cust-bilal",
    name: "Bilal Siddiqui",
    email: "bilal.siddiqui@gmail.com",
    phone: "+92 312 9988776",
    totalSpent: 9400,
    orders: [
      { id: "ord-3941", orderNumber: "#3941", title: "Sunscreen SPF 50", price: 3200, currency: "Rs.", status: "DELIVERED", deliveredDate: "Delivered today 8:30 AM" },
    ],
  },
  {
    id: "cust-fatima",
    name: "Fatima Noor",
    email: "fatima@noorboutique.pk",
    phone: "+92 300 7788990",
    totalSpent: 0,
    orders: [],
  },
];

export const MOCK_TICKETS: Ticket[] = [
  {
    id: "t-1042", number: 1042, subject: "Where is my order #4821?",
    status: "open", priority: "high", type: "problem", channel: "instagram",
    customerId: "cust-ahmed", assignee: "Alex Mercer", team: "Shipping", tags: ["Shipping"],
    orderNumber: "#4821", slaDueAt: ago(-48), createdAt: ago(12), updatedAt: ago(2),
  },
  {
    id: "t-1041", number: 1041, subject: "Exchange denim jacket for size L",
    status: "open", priority: "normal", type: "question", channel: "whatsapp",
    customerId: "cust-sara", assignee: "Alex Mercer", team: "Returns", tags: ["Returns", "Exchange"],
    orderNumber: "#4810", slaDueAt: ago(-95), createdAt: ago(30), updatedAt: ago(8),
  },
  {
    id: "t-1040", number: 1040, subject: "Is the 50ml hyaluronic serum in stock?",
    status: "new", priority: "normal", type: "question", channel: "shopify",
    customerId: "cust-hamza", assignee: "AI Agent", team: "Sales", tags: ["PreSale"],
    slaDueAt: ago(-120), createdAt: ago(15), updatedAt: ago(15),
  },
  {
    id: "t-1039", number: 1039, subject: "Payment failed but amount was deducted",
    status: "new", priority: "urgent", type: "incident", channel: "messenger",
    customerId: "cust-ali", assignee: "", team: "Billing", tags: ["Billing", "Payment"],
    orderNumber: "#5102", slaDueAt: ago(4), createdAt: ago(34), updatedAt: ago(32),
  },
  {
    id: "t-1038", number: 1038, subject: "Change delivery address for order #4825",
    status: "pending", priority: "high", type: "task", channel: "instagram",
    customerId: "cust-zoya", assignee: "Sara Iqbal", team: "Shipping", tags: ["AddressChange"],
    orderNumber: "#4825", createdAt: ago(70), updatedAt: ago(55),
  },
  {
    id: "t-1037", number: 1037, subject: "Bulk order discount for 20 hoodies",
    status: "new", priority: "normal", type: "question", channel: "email",
    customerId: "cust-fatima", assignee: "", team: "Sales", tags: ["Wholesale", "ai-review"],
    slaDueAt: ago(-180), createdAt: ago(5), updatedAt: ago(5),
  },
  {
    id: "t-1036", number: 1036, subject: "Jeans arrived torn – courier claim",
    status: "on_hold", priority: "normal", type: "problem", channel: "whatsapp",
    customerId: "cust-sara", assignee: "Ali Hassan", team: "Returns", tags: ["Damaged", "TCS"],
    orderNumber: "#4750", createdAt: ago(26 * HOUR), updatedAt: ago(5 * HOUR),
  },
  {
    id: "t-1035", number: 1035, subject: "Thanks, the sunscreen arrived!",
    status: "solved", priority: "low", type: "question", channel: "whatsapp",
    customerId: "cust-bilal", assignee: "Alex Mercer", team: "Support", tags: ["Feedback"],
    orderNumber: "#3941", createdAt: ago(130), updatedAt: ago(110),
  },
  {
    id: "t-1021", number: 1021, subject: "Wrong size delivered for order #4792",
    status: "closed", priority: "normal", type: "problem", channel: "instagram",
    customerId: "cust-ahmed", assignee: "Alex Mercer", team: "Returns", tags: ["Returns"],
    orderNumber: "#4792", createdAt: ago(6 * DAY), updatedAt: ago(2 * DAY),
  },
];

export const MOCK_MESSAGES: Record<string, TicketMessage[]> = {
  "t-1042": [
    { id: "m1", ticketId: "t-1042", kind: "customer", author: "Ahmed Khan", createdAt: ago(12), text: "Hi, I placed an order three days ago for the Black Fleece Hoodie. Where is my order #4821? I haven't received tracking yet." },
    { id: "m2", ticketId: "t-1042", kind: "event", author: "Shopify", createdAt: ago(12), text: "Linked order #4821 · Tracking TCS-8829104" },
    { id: "m3", ticketId: "t-1042", kind: "ai", author: "AI Copilot", createdAt: ago(11), text: "Hi Ahmed! Your order #4821 has been shipped via TCS Express and is on the way. Tracking number: TCS-8829104. Expected delivery is tomorrow." },
    { id: "m4", ticketId: "t-1042", kind: "note", author: "Alex Mercer", createdAt: ago(2), text: "Checked TCS portal – parcel is at the Lahore hub." },
  ],
  "t-1041": [
    { id: "m5", ticketId: "t-1041", kind: "customer", author: "Sara Ahmed", createdAt: ago(30), text: "I want to return this product, size is too small for me. Can I exchange it for a Large?" },
    { id: "m6", ticketId: "t-1041", kind: "event", author: "Shopify", createdAt: ago(30), text: "Linked order #4810 · delivered 1 day ago, inside 7-day exchange window" },
    { id: "m7", ticketId: "t-1041", kind: "agent", author: "Alex Mercer", createdAt: ago(20), text: "Hi Sara! Sure, size L is in stock. Can you confirm your pickup address?" },
    { id: "m8", ticketId: "t-1041", kind: "customer", author: "Sara Ahmed", createdAt: ago(8), text: "Yes, same address as the order." },
    { id: "m9", ticketId: "t-1041", kind: "ai", author: "AI Copilot", createdAt: ago(8), text: "Thanks Sara! We have booked a TCS reverse pickup for tomorrow. Please keep the tags on the jacket." },
  ],
  "t-1040": [
    { id: "m10", ticketId: "t-1040", kind: "customer", author: "Hamza Tariq", createdAt: ago(15), text: "Do you have this hyaluronic serum in 50ml available?" },
    { id: "m11", ticketId: "t-1040", kind: "ai", author: "AI Copilot", createdAt: ago(15), text: "Hi Hamza! Yes, the 50ml Hyaluronic Serum is in stock at Rs. 2,400 with same-day dispatch." },
  ],
  "t-1039": [
    { id: "m12", ticketId: "t-1039", kind: "customer", author: "Ali Raza", createdAt: ago(34), text: "My payment failed on checkout step 2 but the amount was deducted! Transaction ref: PK-ALF-992318." },
    { id: "m13", ticketId: "t-1039", kind: "event", author: "Bank Alfalah", createdAt: ago(33), text: "Settlement in progress · order #5102 on hold" },
    { id: "m14", ticketId: "t-1039", kind: "customer", author: "Ali Raza", createdAt: ago(32), text: "Hello?? Anyone there? This is urgent." },
    { id: "m15", ticketId: "t-1039", kind: "ai", author: "AI Copilot", createdAt: ago(32), text: "Hi Ali, sorry for the trouble! We checked transaction PK-ALF-992318 with Bank Alfalah. The payment went through and order #5102 is confirmed." },
  ],
  "t-1038": [
    { id: "m16", ticketId: "t-1038", kind: "customer", author: "Zoya Malik", createdAt: ago(70), text: "Can I change my delivery address to Gulberg III, Block B, Lahore? I won't be at my office today." },
    { id: "m17", ticketId: "t-1038", kind: "agent", author: "Sara Iqbal", createdAt: ago(55), text: "Hi Zoya! Yes, we can update it before the 1 PM dispatch. Can you share your full street address?" },
    { id: "m18", ticketId: "t-1038", kind: "event", author: "Sara Iqbal", createdAt: ago(55), text: "Status changed to Pending" },
  ],
  "t-1037": [
    { id: "m19", ticketId: "t-1037", kind: "customer", author: "Fatima Noor", createdAt: ago(5), text: "Hi, I run a boutique in Karachi. Can I get a discount if I order 20 black hoodies?" },
    // Captain review mode is on for the email inbox: replies wait as drafts. The first one was replaced when Fatima wrote again.
    { id: "m19a", ticketId: "t-1037", kind: "draft", author: "Order Desk Bot", createdAt: ago(4), text: "Thanks for your interest in a bulk order! Which colour and sizes do you need?", draft: { status: "replaced", reviewerId: "agent-alex" } },
    { id: "m19b", ticketId: "t-1037", kind: "customer", author: "Fatima Noor", createdAt: ago(4), text: "All black, sizes M and L. I need them by Friday." },
    { id: "m19c", ticketId: "t-1037", kind: "draft", author: "Order Desk Bot", createdAt: ago(3), text: "Thanks Fatima! 20 black hoodies in M and L is a wholesale order, so our sales team will share the price and confirm if Friday delivery is possible. They will reply here shortly.", draft: { status: "waiting", reviewerId: "agent-alex" } },
  ],
  "t-1036": [
    { id: "m20", ticketId: "t-1036", kind: "customer", author: "Sara Ahmed", createdAt: ago(26 * HOUR), text: "The jeans from order #4750 arrived torn at the knee." },
    { id: "m21", ticketId: "t-1036", kind: "agent", author: "Ali Hassan", createdAt: ago(25 * HOUR), text: "So sorry Sara! We have raised a claim with TCS and will update you soon." },
    { id: "m22", ticketId: "t-1036", kind: "note", author: "Ali Hassan", createdAt: ago(25 * HOUR), text: "TCS claim CLM-2231 raised. Waiting on TCS – usually 3–5 days." },
    { id: "m23", ticketId: "t-1036", kind: "event", author: "Ali Hassan", createdAt: ago(5 * HOUR), text: "Status changed to On-hold" },
  ],
  "t-1035": [
    { id: "m24", ticketId: "t-1035", kind: "customer", author: "Bilal Siddiqui", createdAt: ago(130), text: "Thanks, the sunscreen arrived perfectly packaged! Appreciate the fast delivery." },
    { id: "m25", ticketId: "t-1035", kind: "agent", author: "Alex Mercer", createdAt: ago(112), text: "You're very welcome Bilal! Have a great day ☀️" },
    { id: "m26", ticketId: "t-1035", kind: "event", author: "Alex Mercer", createdAt: ago(110), text: "Status changed to Solved" },
  ],
  "t-1021": [
    { id: "m27", ticketId: "t-1021", kind: "customer", author: "Ahmed Khan", createdAt: ago(6 * DAY), text: "I ordered a Large but received a Medium in order #4792." },
    { id: "m28", ticketId: "t-1021", kind: "agent", author: "Alex Mercer", createdAt: ago(6 * DAY - HOUR), text: "Sorry Ahmed! A replacement in Large has been shipped today." },
    { id: "m29", ticketId: "t-1021", kind: "event", author: "Alex Mercer", createdAt: ago(5 * DAY), text: "Status changed to Solved" },
    { id: "m30", ticketId: "t-1021", kind: "event", author: "System", createdAt: ago(2 * DAY), text: "Ticket closed automatically" },
  ],
};
