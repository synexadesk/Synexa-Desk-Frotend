"use client";

// Contacts ↔ backend (Contacts pages)
//   GET    /contacts                    the list (with labels and company)
//   GET    /contacts/:id                one contact (also notes and tickets)
//   POST   /contacts · PATCH /contacts/:id · DELETE /contacts/:id (administrators)
//   PUT    /contacts/:id/labels         the contact's labels
//   POST   /contacts/:id/notes · DELETE /contacts/:id/notes/:noteId
//   POST   /contacts/:id/merge          merge a duplicate into this contact
//   GET    /contacts/active             customers with the website chat open right now
//   POST   /contacts/import · GET /contacts/imports   CSV import (the browser reads the file)
//   GET    /companies · GET /companies/:id · POST /companies          Contacts → Companies
//   GET    /segments · POST /segments · DELETE /segments/:id · GET /contacts?segment_id=   Contacts → Segments

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { Contact, ContactFilter, DataImport, Segment } from "@/types";
import { labelIdsFor, useLabels } from "@/features/settings/hooks/useLabels";
import type { ContactFields } from "./useContactStore";

interface ApiContact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  country: string | null;
  blocked: boolean;
  custom_attributes: Record<string, unknown>;
  last_activity_at: string;
  created_at: string;
  companies: { id: string; name: string } | null;
  contact_labels: { labels: { id: string; title: string } }[];
  contact_notes?: { id: string; body: string; created_at: string; tenant_members: { users: { name: string } } | null }[];
}

function toContact(c: ApiContact): Contact {
  return {
    id: c.id,
    name: c.name,
    email: c.email ?? "",
    phone: c.phone ?? "",
    company: c.companies?.name ?? "",
    city: c.city ?? "",
    country: c.country ?? "",
    labels: c.contact_labels.map((l) => l.labels.title),
    attributes: Object.fromEntries(Object.entries(c.custom_attributes ?? {}).map(([key, value]) => [key, String(value ?? "")])),
    notes: (c.contact_notes ?? []).map((n) => ({ id: n.id, text: n.body, author: n.tenant_members?.users.name ?? "Someone", createdAt: n.created_at })),
    online: false, // see useActiveContacts()
    blocked: c.blocked,
    lastActivityAt: c.last_activity_at,
    createdAt: c.created_at,
  };
}

const NO_CONTACTS: Contact[] = [];

/** The open store's contacts (the 100 most recently active) */
export function useContacts() {
  const query = useQuery({
    queryKey: ["contacts"],
    queryFn: () => apiRequest<{ data: ApiContact[] }>("/contacts?per_page=100"),
    select: (page) => page.data.map(toContact),
  });
  return { contacts: query.data ?? NO_CONTACTS, isLoading: query.isLoading };
}

/** One contact, with notes */
export function useContact(id: string) {
  const query = useQuery({
    queryKey: ["contact", id],
    queryFn: () => apiRequest<ApiContact>(`/contacts/${id}`),
    select: toContact,
  });
  return { contact: query.data, isLoading: query.isLoading };
}

export function useContactActions() {
  const queryClient = useQueryClient();
  const { labels } = useLabels();

  // A contact changed: reload the lists that show it (tickets show the customer's name too)
  const reload = (id?: string) => {
    queryClient.invalidateQueries({ queryKey: ["contacts"] });
    queryClient.invalidateQueries({ queryKey: ["tickets"] });
    if (id) queryClient.invalidateQueries({ queryKey: ["contact", id] });
  };
  // The contact as it is now (to add one label / one attribute to what is already there)
  const current = (id: string) => {
    const saved = queryClient.getQueryData<ApiContact>(["contact", id]);
    return saved ? toContact(saved) : undefined;
  };

  const save = useMutation({
    mutationFn: async ({ fields, id }: { fields: ContactFields; id?: string }) => {
      const body = {
        name: fields.name,
        email: fields.email || null,
        phone: fields.phone || null,
        city: fields.city || null,
        country: fields.country || null,
        company_id: await companyIdFor(fields.company), // the company is typed as a name
      };
      const saved = id
        ? await apiRequest<ApiContact>(`/contacts/${id}`, { method: "PATCH", body })
        : await apiRequest<ApiContact>("/contacts", { method: "POST", body });
      return saved.id;
    },
    onSuccess: (id) => reload(id),
    onError: showError,
  });

  const change = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) => apiRequest(`/contacts/${id}`, { method: "PATCH", body }),
    onSuccess: (_, { id }) => reload(id),
    onError: showError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/contacts/${id}`, { method: "DELETE" }),
    onSuccess: () => reload(),
    onError: showError,
  });

  const setLabels = useMutation({
    mutationFn: async ({ id, titles }: { id: string; titles: string[] }) =>
      apiRequest(`/contacts/${id}/labels`, { method: "PUT", body: { label_ids: await labelIdsFor(titles, labels) } }),
    onSuccess: (_, { id }) => reload(id),
    onError: showError,
  });

  const addNote = useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) => apiRequest(`/contacts/${id}/notes`, { method: "POST", body: { body: text } }),
    onSuccess: (_, { id }) => reload(id),
    onError: showError,
  });

  const deleteNote = useMutation({
    mutationFn: ({ id, noteId }: { id: string; noteId: string }) => apiRequest(`/contacts/${id}/notes/${noteId}`, { method: "DELETE" }),
    onSuccess: (_, { id }) => reload(id),
    onError: showError,
  });

  // The duplicate's tickets, channels, notes and labels move to keepId; then the duplicate is deleted
  const merge = useMutation({
    mutationFn: ({ keepId, otherId }: { keepId: string; otherId: string }) =>
      apiRequest(`/contacts/${keepId}/merge`, { method: "POST", body: { other_contact_id: otherId } }),
    onSuccess: (_, { keepId }) => {
      reload(keepId);
      queryClient.invalidateQueries({ queryKey: ["companies"] });
    },
    onError: showError,
  });

  const importRows = useMutation({
    mutationFn: ({ fileName, rows }: { fileName: string; rows: ContactFields[] }) =>
      apiRequest<ApiImport>("/contacts/import", {
        method: "POST",
        body: { file_name: fileName, rows: rows.map((r) => ({ name: r.name, email: r.email, phone: r.phone, city: r.city, country: r.country })) },
      }),
    onSuccess: () => {
      reload();
      queryClient.invalidateQueries({ queryKey: ["contact-imports"] });
    },
  });

  return {
    /** Add (no id) or edit. Returns the contact's id. */
    saveContact: (fields: ContactFields, id?: string) => save.mutateAsync({ fields, id }),
    deleteContact: remove.mutate,
    setBlocked: (id: string, blocked: boolean) => change.mutate({ id, body: { blocked } }),
    setAttribute: (id: string, key: string, value: string) =>
      change.mutate({ id, body: { custom_attributes: { ...current(id)?.attributes, [key]: value } } }),
    toggleLabel: (id: string, title: string) => {
      const now = current(id)?.labels ?? [];
      setLabels.mutate({ id, titles: now.includes(title) ? now.filter((t) => t !== title) : [...now, title] });
    },
    addNote: (id: string, text: string) => addNote.mutate({ id, text }),
    deleteNote: (id: string, noteId: string) => deleteNote.mutate({ id, noteId }),
    mergeContacts: (keepId: string, otherId: string) => merge.mutateAsync({ keepId, otherId }),
    /** → how many were imported / skipped (already there) / invalid */
    importContacts: async (fileName: string, rows: ContactFields[]) => toImport(await importRows.mutateAsync({ fileName, rows })),
  };
}

// "Noor Boutique" → that company's id (made when it doesn't exist yet); "" → no company
async function companyIdFor(name?: string) {
  const wanted = name?.trim();
  if (!wanted) return null;
  const found = await apiRequest<{ data: ApiCompany[] }>(`/companies?per_page=100&search=${encodeURIComponent(wanted)}`);
  const same = found.data.find((c) => c.name.toLowerCase() === wanted.toLowerCase());
  return same?.id ?? (await apiRequest<ApiCompany>("/companies", { method: "POST", body: { name: wanted } })).id;
}

// ---------- Contacts → Active now ----------

/** Customers with the website chat open right now (checked again every 15 seconds) */
export function useActiveContacts() {
  const query = useQuery({
    queryKey: ["contacts", "active"],
    queryFn: () => apiRequest<ApiContact[]>("/contacts/active"),
    select: (list) => list.map((c) => ({ ...toContact(c), online: true })),
    refetchInterval: 15_000,
  });
  return { contacts: query.data ?? NO_CONTACTS, isLoading: query.isLoading };
}

// ---------- Contacts → Companies ----------

interface ApiCompany {
  id: string;
  name: string;
  domain: string | null;
  _count?: { contacts: number };
  contacts?: { id: string; name: string; email: string | null }[];
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  contactCount: number;
}

const NO_COMPANIES: Company[] = [];

export function useCompanies() {
  const query = useQuery({
    queryKey: ["companies"],
    queryFn: () => apiRequest<{ data: ApiCompany[] }>("/companies?per_page=100"),
    select: (page) => page.data.map((c): Company => ({ id: c.id, name: c.name, domain: c.domain ?? "", contactCount: c._count?.contacts ?? 0 })),
  });
  return { companies: query.data ?? NO_COMPANIES, isLoading: query.isLoading };
}

/** One company's contacts (loaded when it is opened) */
export function useCompanyContacts(companyId?: string) {
  const query = useQuery({
    queryKey: ["companies", companyId],
    enabled: !!companyId,
    queryFn: () => apiRequest<ApiCompany>(`/companies/${companyId}`),
  });
  return query.data?.contacts ?? [];
}

// ---------- Contacts → Segments ----------

interface ApiSegment {
  id: string;
  name: string;
  filter: { label?: string; city?: string; company_id?: string };
}

const NO_SEGMENTS: Segment[] = [];

/** The saved segments; their company is shown by name */
export function useSegments() {
  const { companies } = useCompanies();
  const query = useQuery({ queryKey: ["segments"], queryFn: () => apiRequest<ApiSegment[]>("/segments") });
  const segments = query.data?.map(
    (s): Segment => ({
      id: s.id,
      name: s.name,
      filter: { label: s.filter.label ?? "", city: s.filter.city ?? "", company: companies.find((c) => c.id === s.filter.company_id)?.name ?? "" },
    }),
  );
  return { segments: segments ?? NO_SEGMENTS, isLoading: query.isLoading };
}

/** The contacts in one segment (the backend applies its filter) */
export function useSegmentContacts(segmentId?: string) {
  const query = useQuery({
    queryKey: ["contacts", "segment", segmentId],
    enabled: !!segmentId,
    queryFn: () => apiRequest<{ data: ApiContact[] }>(`/contacts?per_page=100&segment_id=${segmentId}`),
    select: (page) => page.data.map(toContact),
  });
  return { contacts: query.data ?? NO_CONTACTS, isLoading: query.isLoading };
}

export function useSegmentActions() {
  const queryClient = useQueryClient();
  const { companies } = useCompanies();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["segments"] });

  const save = useMutation({
    mutationFn: ({ name, filter }: { name: string; filter: ContactFilter }) =>
      apiRequest<ApiSegment>("/segments", {
        method: "POST",
        body: { name, filter: { label: filter.label, city: filter.city, company_id: companies.find((c) => c.name === filter.company)?.id } },
      }),
    onSuccess: reload,
    onError: showError,
  });
  const remove = useMutation({ mutationFn: (id: string) => apiRequest(`/segments/${id}`, { method: "DELETE" }), onSuccess: reload, onError: showError });

  return {
    /** → the new segment's id */
    saveSegment: async (name: string, filter: ContactFilter) => (await save.mutateAsync({ name, filter })).id,
    deleteSegment: remove.mutate,
  };
}

// ---------- Settings → Data: CSV imports ----------

interface ApiImport {
  id: string;
  file_name: string;
  total_rows: number;
  imported_rows: number;
  skipped_rows: number;
  invalid_rows: number;
  created_at: string;
}

const toImport = (i: ApiImport): DataImport & { invalid: number } => ({
  id: i.id,
  fileName: i.file_name,
  total: i.total_rows,
  imported: i.imported_rows,
  skipped: i.skipped_rows,
  invalid: i.invalid_rows,
  createdAt: i.created_at,
});

const NO_IMPORTS: DataImport[] = [];

export function useImports() {
  const query = useQuery({ queryKey: ["contact-imports"], queryFn: () => apiRequest<ApiImport[]>("/contacts/imports"), select: (list) => list.map(toImport) });
  return query.data ?? NO_IMPORTS;
}
