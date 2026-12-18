import { create } from "zustand";
import { useSettingsStore } from "@/features/settings/hooks/useSettingsStore";

// Help Center: public self-service articles, organised in portals (one per brand)

export interface Portal {
  id: string;
  name: string;
  slug: string;
  customDomain: string;
  color: string;
  headerText: string;
  pageTitle: string;
  showChatWidget: boolean;
  locales: string[]; // language codes
  defaultLocale: string;
}

export interface HelpCategory {
  id: string;
  portalId: string;
  locale: string;
  name: string;
  description: string;
  icon: string;
}

export interface Article {
  id: string;
  portalId: string;
  locale: string;
  categoryId: string; // "" = no category
  title: string;
  content: string;
  status: "draft" | "published" | "archived";
  author: string;
  views: number;
  updatedAt: string;
}

export const LOCALES: Record<string, string> = { en: "English", ur: "Urdu", ar: "Arabic", fr: "French", es: "Spanish" };

const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
const now = () => new Date().toISOString();
let idCounter = 0;
const newId = (prefix: string) => `${prefix}-${Date.now()}-${idCounter++}`;
const log = (text: string) => useSettingsStore.getState().log(text);

const MOCK_PORTALS: Portal[] = [
  { id: "portal-abc", name: "ABC Fashion Help", slug: "abc-fashion", customDomain: "help.abcfashion.pk", color: "#2a78d6", headerText: "How can we help?", pageTitle: "ABC Fashion Help Center", showChatWidget: true, locales: ["en", "ur"], defaultLocale: "en" },
  { id: "portal-acme", name: "Acme Retail Help", slug: "acme-retail", customDomain: "", color: "#1baf7a", headerText: "Answers for Acme shoppers", pageTitle: "Acme Help", showChatWidget: false, locales: ["en"], defaultLocale: "en" },
];

const MOCK_CATEGORIES: HelpCategory[] = [
  { id: "cat-orders", portalId: "portal-abc", locale: "en", name: "Orders & delivery", description: "Tracking, delivery times and address changes", icon: "local_shipping" },
  { id: "cat-returns", portalId: "portal-abc", locale: "en", name: "Returns & exchanges", description: "Exchange sizes, return items, refunds", icon: "assignment_return" },
  { id: "cat-sizing", portalId: "portal-abc", locale: "en", name: "Sizing", description: "Size charts and fit", icon: "straighten" },
  { id: "cat-orders-ur", portalId: "portal-abc", locale: "ur", name: "آرڈر اور ڈیلیوری", description: "ٹریکنگ اور ڈیلیوری کا وقت", icon: "local_shipping" },
  { id: "cat-acme-faq", portalId: "portal-acme", locale: "en", name: "General", description: "Common questions", icon: "help" },
];

const MOCK_ARTICLES: Article[] = [
  { id: "art-delivery", portalId: "portal-abc", locale: "en", categoryId: "cat-orders", title: "How long does delivery take?", content: "Orders inside Lahore, Karachi and Islamabad arrive in 2–3 working days. Other cities take 3–5 working days.\n\nYou get a tracking link by WhatsApp and email as soon as your parcel ships.", status: "published", author: "Sara Iqbal", views: 1240, updatedAt: ago(6) },
  { id: "art-track", portalId: "portal-abc", locale: "en", categoryId: "cat-orders", title: "How do I track my order?", content: "Open the tracking link in your shipping message, or enter your order number on our Track Order page.", status: "published", author: "Alex Mercer", views: 860, updatedAt: ago(12) },
  { id: "art-exchange", portalId: "portal-abc", locale: "en", categoryId: "cat-returns", title: "Exchange policy", content: "You can exchange an item within 7 days of delivery if it is unworn and has its tags. We book the pickup for you.", status: "published", author: "Ali Hassan", views: 530, updatedAt: ago(20) },
  { id: "art-hoodie-size", portalId: "portal-abc", locale: "en", categoryId: "cat-sizing", title: "Size guide for hoodies", content: "Our hoodies run true to size. Between sizes? Pick the bigger one.", status: "draft", author: "Sara Iqbal", views: 0, updatedAt: ago(1) },
  { id: "art-cod-fee", portalId: "portal-abc", locale: "en", categoryId: "cat-orders", title: "Cash on delivery charges", content: "We no longer charge for cash on delivery.", status: "archived", author: "Alex Mercer", views: 210, updatedAt: ago(60) },
  { id: "art-delivery-ur", portalId: "portal-abc", locale: "ur", categoryId: "cat-orders-ur", title: "ڈیلیوری میں کتنا وقت لگتا ہے؟", content: "بڑے شہروں میں 2 سے 3 دن، باقی شہروں میں 3 سے 5 دن۔", status: "published", author: "Sara Iqbal", views: 190, updatedAt: ago(6) },
];

interface HelpCenterState {
  portals: Portal[];
  categories: HelpCategory[];
  articles: Article[];
  portalId: string; // portal you are editing (picker at the top)
  setPortal: (id: string) => void;
  updatePortal: (changes: Partial<Portal>) => void;
  saveCategory: (category: Omit<HelpCategory, "id" | "portalId"> & { id?: string }) => void;
  deleteCategory: (id: string) => void;
  newArticle: (locale: string, author: string) => string;
  updateArticle: (id: string, changes: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
}

export const useHelpCenterStore = create<HelpCenterState>((set, get) => ({
  portals: MOCK_PORTALS,
  categories: MOCK_CATEGORIES,
  articles: MOCK_ARTICLES,
  portalId: "portal-abc",

  setPortal: (portalId) => set({ portalId }),

  updatePortal: (changes) => {
    set({ portals: get().portals.map((p) => (p.id === get().portalId ? { ...p, ...changes } : p)) });
    log(`Updated Help Center portal settings`);
  },

  saveCategory: (category) => {
    const { categories, portalId } = get();
    set({
      categories: category.id ? categories.map((c) => (c.id === category.id ? { ...c, ...category } : c)) : [...categories, { ...category, id: newId("cat"), portalId }],
    });
    log(`${category.id ? "Updated" : "Created"} Help Center category "${category.name}"`);
  },

  // Its articles stay, without a category
  deleteCategory: (id) => {
    const cat = get().categories.find((c) => c.id === id);
    set({ categories: get().categories.filter((c) => c.id !== id), articles: get().articles.map((a) => (a.categoryId === id ? { ...a, categoryId: "" } : a)) });
    log(`Deleted Help Center category "${cat?.name}"`);
  },

  newArticle: (locale, author) => {
    const id = newId("art");
    set({ articles: [{ id, portalId: get().portalId, locale, categoryId: "", title: "", content: "", status: "draft", author, views: 0, updatedAt: now() }, ...get().articles] });
    return id;
  },

  updateArticle: (id, changes) => set({ articles: get().articles.map((a) => (a.id === id ? { ...a, ...changes, updatedAt: now() } : a)) }),

  deleteArticle: (id) => {
    const art = get().articles.find((a) => a.id === id);
    set({ articles: get().articles.filter((a) => a.id !== id) });
    log(`Deleted Help Center article "${art?.title || "Untitled"}"`);
  },
}));

// The portal currently picked at the top
export const useCurrentPortal = () => useHelpCenterStore((s) => s.portals.find((p) => p.id === s.portalId)!);
