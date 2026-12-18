import { create } from "zustand";

// The stores (accounts) you can switch between from the sidebar, like Chatwoot's account switcher.
// Demo: switching only changes the store name (also shown in Settings → Account settings); the data is the same.

export interface WorkspaceStore {
  id: string;
  name: string;
  domain: string;
  plan: "Shopify" | "Shopify Plus";
  features: string[]; // turned on by the Super Admin, see STORE_FEATURES
  createdAt: string;
}

// Features a Super Admin can turn on or off per store
export const STORE_FEATURES = [
  { id: "captain", label: "Captain AI" },
  { id: "comments", label: "Comments" },
  { id: "campaigns", label: "Campaigns" },
  { id: "help_center", label: "Help Center" },
  { id: "calls", label: "Calls" },
];
const ALL_FEATURES = STORE_FEATURES.map((f) => f.id);

interface WorkspaceState {
  stores: WorkspaceStore[];
  currentStoreId: string;
  switchStore: (id: string) => void;
  addStore: (name: string, domain: string) => void;
  renameStore: (id: string, name: string) => void;
  updateStore: (id: string, changes: Partial<WorkspaceStore>) => void;
}

const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  stores: [
    { id: "store-abc", name: "ABC Fashion", domain: "abcfashion.myshopify.com", plan: "Shopify Plus", features: ALL_FEATURES, createdAt: ago(400) },
    { id: "store-acme", name: "Acme Retail Hub", domain: "acme-retail.myshopify.com", plan: "Shopify Plus", features: ALL_FEATURES, createdAt: ago(300) },
    { id: "store-xyz", name: "XYZ Cosmetics", domain: "xyz-cosmetics.myshopify.com", plan: "Shopify", features: ["captain", "comments"], createdAt: ago(90) },
  ],
  currentStoreId: "store-abc",

  switchStore: (currentStoreId) => set({ currentStoreId }),

  addStore: (name, domain) => {
    const store: WorkspaceStore = { id: `store-${Date.now()}`, name, domain, plan: "Shopify", features: ["captain"], createdAt: new Date().toISOString() };
    set({ stores: [...get().stores, store], currentStoreId: store.id });
  },

  renameStore: (id, name) => set({ stores: get().stores.map((s) => (s.id === id ? { ...s, name } : s)) }),
  updateStore: (id, changes) => set({ stores: get().stores.map((s) => (s.id === id ? { ...s, ...changes } : s)) }),
}));
