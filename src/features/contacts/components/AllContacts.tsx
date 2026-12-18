"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SearchInput } from "@/components/common/SearchInput";
import { useLabels } from "@/features/settings/hooks/useLabels";
import { useContacts } from "../hooks/useContacts";
import { downloadContactsCsv } from "../csv";
import { ContactTable } from "./ContactTable";
import { ContactDialog } from "./ContactDialog";
import { ImportContactsButton } from "./ImportContactsButton";

const SORTS = {
  activity: { label: "Last activity", fn: (a: string, b: string) => b.localeCompare(a) },
  name: { label: "Name (A–Z)", fn: (a: string, b: string) => a.localeCompare(b) },
  created: { label: "Newest first", fn: (a: string, b: string) => b.localeCompare(a) },
};

// Contacts → All contacts: search, filter, sort, import, export, new contact
export function AllContacts() {
  const { contacts } = useContacts(); // from the backend
  const { labels } = useLabels(); // Settings → Labels (the store's real labels)
  const [search, setSearch] = useState("");
  const [label, setLabel] = useState("");
  const [sort, setSort] = useState<keyof typeof SORTS>("activity");
  const [isAdding, setIsAdding] = useState(false);

  const q = search.trim().toLowerCase();
  const field = (c: (typeof contacts)[number]) => (sort === "name" ? c.name : sort === "created" ? c.createdAt : c.lastActivityAt);
  const shown = contacts
    .filter((c) => !q || `${c.name} ${c.email} ${c.phone} ${c.company}`.toLowerCase().includes(q))
    .filter((c) => !label || c.labels.includes(label))
    .sort((a, b) => SORTS[sort].fn(field(a), field(b)));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, phone, company..." />
        <Select value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Filter by label" className="h-8">
          <option value="">All labels</option>
          {labels.map((l) => (
            <option key={l.id} value={l.title}>
              {l.title}
            </option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} aria-label="Sort contacts" className="h-8">
          {Object.entries(SORTS).map(([id, s]) => (
            <option key={id} value={id}>
              {s.label}
            </option>
          ))}
        </Select>
        <span className="ml-auto flex items-center gap-2">
          <ImportContactsButton />
          <Button variant="secondary" icon="download" onClick={() => downloadContactsCsv(shown)}>
            Export
          </Button>
          <Button icon="person_add" onClick={() => setIsAdding(true)}>
            New contact
          </Button>
        </span>
      </div>
      <p className="text-[11.5px] text-theme-text-muted">
        {shown.length} of {contacts.length} contacts
      </p>
      <ContactTable contacts={shown} />
      {isAdding && <ContactDialog onClose={() => setIsAdding(false)} />}
    </div>
  );
}
