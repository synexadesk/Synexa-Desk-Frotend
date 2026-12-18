import type { Contact, DataImport, Segment } from "@/types";

// Demo contacts. The "cust-…" ones are the Tickets demo customers, so their tickets show up.
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const DAY = 1440;

const contact = (c: Partial<Contact> & Pick<Contact, "id" | "name" | "email">): Contact => ({
  phone: "",
  company: "",
  city: "",
  country: "Pakistan",
  labels: [],
  attributes: {},
  notes: [],
  online: false,
  blocked: false,
  lastActivityAt: ago(DAY),
  createdAt: ago(90 * DAY),
  ...c,
});

export const MOCK_CONTACTS: Contact[] = [
  contact({ id: "cust-ahmed", name: "Ahmed Khan", email: "ahmed.khan@gmail.com", phone: "+92 300 8492019", city: "Lahore", labels: ["vip", "shipping"], attributes: { customer_tier: "Gold" }, lastActivityAt: ago(12), online: true, currentPage: "/products/black-fleece-hoodie",
    notes: [{ id: "note-1", text: "Prefers WhatsApp over email. Ordered 6 times this year.", author: "Sara Iqbal", createdAt: ago(20 * DAY) }] }),
  contact({ id: "cust-sara", name: "Sara Ahmed", email: "sara.ahmed@outlook.com", phone: "+92 321 4455667", city: "Karachi", labels: ["returns"], lastActivityAt: ago(8) }),
  contact({ id: "cust-hamza", name: "Hamza Tariq", email: "hamza.tariq@gmail.com", phone: "+92 333 9876543", city: "Islamabad", labels: ["presale"], lastActivityAt: ago(15), online: true, currentPage: "/products/hyaluronic-serum-50ml" }),
  contact({ id: "cust-ali", name: "Ali Raza", email: "ali.raza@yahoo.com", phone: "+92 345 1122334", city: "Lahore", labels: ["billing"], lastActivityAt: ago(32) }),
  contact({ id: "cust-zoya", name: "Zoya Malik", email: "zoya.malik@icloud.com", phone: "+92 301 5566778", city: "Karachi", labels: ["vip"], attributes: { customer_tier: "Silver" }, lastActivityAt: ago(60) }),
  contact({ id: "cust-bilal", name: "Bilal Siddiqui", email: "bilal.siddiqui@gmail.com", phone: "+92 312 9988776", city: "Rawalpindi", lastActivityAt: ago(3 * DAY) }),
  contact({ id: "cust-fatima", name: "Fatima Noor", email: "fatima@noorboutique.pk", phone: "+92 300 7788990", company: "Noor Boutique", city: "Karachi", labels: ["presale"], lastActivityAt: ago(3) }),
  contact({ id: "contact-hina", name: "Hina Aslam", email: "hina@noorboutique.pk", company: "Noor Boutique", city: "Karachi", lastActivityAt: ago(2 * DAY) }),
  contact({ id: "contact-omar", name: "Omar Farooq", email: "omar@gulwholesale.pk", phone: "+92 42 3577 1100", company: "Gul Wholesale", city: "Lahore", lastActivityAt: ago(5 * DAY) }),
  contact({ id: "contact-nida", name: "Nida Shah", email: "nida@zenstyle.pk", company: "Zen Style", city: "Islamabad", online: true, currentPage: "/collections/winter-sale", lastActivityAt: ago(1) }),
  // Same person as Ahmed Khan (same phone, other email): use Merge
  contact({ id: "contact-ahmed-2", name: "Ahmed K.", email: "ahmedkhan.work@gmail.com", phone: "+92 300 8492019", city: "Lahore", lastActivityAt: ago(40 * DAY), createdAt: ago(40 * DAY) }),
  contact({ id: "contact-spam", name: "Promo Bot", email: "deals@cheap-followers.biz", blocked: true, country: "", lastActivityAt: ago(10 * DAY) }),
];

export const MOCK_SEGMENTS: Segment[] = [
  { id: "segment-vip-lahore", name: "VIP customers in Lahore", filter: { label: "vip", city: "Lahore", company: "" } },
  { id: "segment-karachi", name: "Everyone in Karachi", filter: { label: "", city: "Karachi", company: "" } },
];

export const MOCK_IMPORTS: DataImport[] = [{ id: "import-1", fileName: "shopify-customers-oct.csv", total: 5, imported: 4, skipped: 1, createdAt: ago(9 * DAY) }];
