// ---------- Contacts & Companies ----------

export interface ContactNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Contact {
  id: string; // same id as the ticket customer ("cust-…") when they have tickets
  name: string;
  email: string;
  phone: string;
  company: string; // "" = none
  city: string;
  country: string;
  labels: string[]; // label titles from Settings → Labels
  attributes: Record<string, string>; // contact custom attributes (Settings → Custom attributes)
  notes: ContactNote[];
  online: boolean; // browsing the store with the chat widget right now
  currentPage?: string; // page they are on, when online
  blocked: boolean;
  lastActivityAt: string;
  createdAt: string;
}

// Saved contact filter ("" = any)
export interface ContactFilter {
  label: string;
  city: string;
  company: string;
}

export interface Segment {
  id: string;
  name: string;
  filter: ContactFilter;
}

// Settings → Data: one CSV import
export interface DataImport {
  id: string;
  fileName: string;
  total: number;
  imported: number;
  skipped: number;
  createdAt: string;
}
