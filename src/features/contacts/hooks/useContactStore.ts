import { create } from "zustand";
import type { Contact, ContactFilter, DataImport, Segment } from "@/types";
import { useTicketStore } from "@/features/tickets/hooks/useTicketStore";
import { useSettingsStore } from "@/features/settings/hooks/useSettingsStore";
import { MOCK_CONTACTS, MOCK_IMPORTS, MOCK_SEGMENTS } from "../mockData";

const ME = "Alex Mercer";
let idCounter = 0;
const newId = (prefix: string) => `${prefix}-${Date.now()}-${idCounter++}`;
const now = () => new Date().toISOString();

// Does a contact match a saved filter? ("" = any)
export const matchesFilter = (c: Contact, f: ContactFilter) =>
  (!f.label || c.labels.includes(f.label)) && (!f.city || c.city === f.city) && (!f.company || c.company === f.company);

export type ContactFields = Pick<Contact, "name" | "email" | "phone" | "company" | "city" | "country">;

interface ContactState {
  contacts: Contact[];
  segments: Segment[];
  imports: DataImport[];

  saveContact: (fields: ContactFields, id?: string) => string; // add (no id) or edit; returns the id
  deleteContact: (id: string) => void;
  setAttribute: (id: string, key: string, value: string) => void;
  toggleLabel: (id: string, label: string) => void;
  addNote: (id: string, text: string) => void;
  deleteNote: (id: string, noteId: string) => void;
  setBlocked: (id: string, blocked: boolean) => void;
  merge: (keepId: string, removeId: string) => void;
  saveSegment: (name: string, filter: ContactFilter) => void;
  deleteSegment: (id: string) => void;
  importContacts: (fileName: string, rows: ContactFields[]) => DataImport;
}

export const useContactStore = create<ContactState>((set, get) => {
  const update = (id: string, change: (c: Contact) => Partial<Contact>) =>
    set({ contacts: get().contacts.map((c) => (c.id === id ? { ...c, ...change(c) } : c)) });
  const log = (text: string) => useSettingsStore.getState().log(text);

  return {
    contacts: MOCK_CONTACTS,
    segments: MOCK_SEGMENTS,
    imports: MOCK_IMPORTS,

    saveContact: (fields, id) => {
      if (id) {
        update(id, () => fields);
        // Keep the ticket screen's customer card in step
        useTicketStore.setState((s) => ({ customers: s.customers.map((c) => (c.id === id ? { ...c, name: fields.name, email: fields.email, phone: fields.phone } : c)) }));
        log(`Updated contact ${fields.name}`);
        return id;
      }
      const contact: Contact = { ...fields, id: newId("contact"), labels: [], attributes: {}, notes: [], online: false, blocked: false, lastActivityAt: now(), createdAt: now() };
      set({ contacts: [contact, ...get().contacts] });
      log(`Created contact ${fields.name}`);
      return contact.id;
    },

    deleteContact: (id) => {
      const contact = get().contacts.find((c) => c.id === id);
      set({ contacts: get().contacts.filter((c) => c.id !== id) });
      log(`Deleted contact ${contact?.name}`);
    },

    setAttribute: (id, key, value) => update(id, (c) => ({ attributes: { ...c.attributes, [key]: value } })),
    toggleLabel: (id, label) => update(id, (c) => ({ labels: c.labels.includes(label) ? c.labels.filter((l) => l !== label) : [...c.labels, label] })),
    addNote: (id, text) => update(id, (c) => ({ notes: [{ id: newId("note"), text, author: ME, createdAt: now() }, ...c.notes] })),
    deleteNote: (id, noteId) => update(id, (c) => ({ notes: c.notes.filter((n) => n.id !== noteId) })),

    setBlocked: (id, blocked) => {
      update(id, () => ({ blocked }));
      log(`${blocked ? "Blocked" : "Unblocked"} contact ${get().contacts.find((c) => c.id === id)?.name}`);
    },

    // Keep one contact, move everything from the duplicate into it, then remove the duplicate
    merge: (keepId, removeId) => {
      const { contacts } = get();
      const keep = contacts.find((c) => c.id === keepId);
      const dup = contacts.find((c) => c.id === removeId);
      if (!keep || !dup) return;
      const fill = (a: string, b: string) => a || b;
      const merged: Contact = {
        ...keep,
        phone: fill(keep.phone, dup.phone),
        company: fill(keep.company, dup.company),
        city: fill(keep.city, dup.city),
        country: fill(keep.country, dup.country),
        labels: [...new Set([...keep.labels, ...dup.labels])],
        attributes: { ...dup.attributes, ...keep.attributes },
        notes: [...keep.notes, ...dup.notes],
        lastActivityAt: keep.lastActivityAt > dup.lastActivityAt ? keep.lastActivityAt : dup.lastActivityAt,
      };
      set({ contacts: contacts.filter((c) => c.id !== removeId).map((c) => (c.id === keepId ? merged : c)) });

      // The duplicate's tickets now belong to the kept contact
      useTicketStore.setState((s) => {
        const hasCustomer = s.customers.some((c) => c.id === keepId);
        return {
          tickets: s.tickets.map((t) => (t.customerId === removeId ? { ...t, customerId: keepId } : t)),
          customers: hasCustomer ? s.customers : [...s.customers, { id: keepId, name: keep.name, email: keep.email, phone: keep.phone, totalSpent: 0, orders: [] }],
        };
      });
      log(`Merged contact ${dup.name} (${dup.email}) into ${keep.name}`);
    },

    saveSegment: (name, filter) => {
      set({ segments: [...get().segments, { id: newId("segment"), name, filter }] });
      log(`Created contact segment "${name}"`);
    },
    deleteSegment: (id) => set({ segments: get().segments.filter((s) => s.id !== id) }),

    // Adds new contacts; rows with an email we already have are skipped
    importContacts: (fileName, rows) => {
      const known = new Set(get().contacts.map((c) => c.email.toLowerCase()));
      const fresh = rows.filter((r) => {
        const key = r.email.toLowerCase();
        if (known.has(key)) return false;
        known.add(key);
        return true;
      });
      const added: Contact[] = fresh.map((r) => ({ ...r, id: newId("contact"), labels: [], attributes: {}, notes: [], online: false, blocked: false, lastActivityAt: now(), createdAt: now() }));
      const record: DataImport = { id: newId("import"), fileName, total: rows.length, imported: added.length, skipped: rows.length - added.length, createdAt: now() };
      set({ contacts: [...added, ...get().contacts], imports: [record, ...get().imports] });
      log(`Imported ${added.length} contacts from ${fileName}`);
      return record;
    },
  };
});
