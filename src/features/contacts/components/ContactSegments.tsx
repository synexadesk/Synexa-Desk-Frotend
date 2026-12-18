"use client";

import { useState } from "react";
import type { ContactFilter } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { useLabels } from "@/features/settings/hooks/useLabels";
import { matchesFilter } from "../hooks/useContactStore";
import { useCompanies, useContacts, useSegmentActions, useSegmentContacts, useSegments } from "../hooks/useContacts";
import { ContactTable } from "./ContactTable";

const describe = (f: ContactFilter) => [f.label && `label ${f.label}`, f.city && `in ${f.city}`, f.company && `at ${f.company}`].filter(Boolean).join(" · ") || "everyone";

// Contacts → Segments: saved filters (on the backend). Pick one to see who is in it.
export function ContactSegments() {
  const { segments } = useSegments();
  const { deleteSegment } = useSegmentActions();
  const [chosenId, setOpenId] = useState(""); // "" = the first segment
  const [isAdding, setIsAdding] = useState(false);
  const open = segments.find((s) => s.id === chosenId) ?? segments[0];
  const openId = open?.id ?? "";
  const { contacts: inSegment } = useSegmentContacts(openId || undefined);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {segments.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setOpenId(s.id)}
            className={`h-8 px-3 rounded-lg border text-[12.5px] cursor-pointer ${s.id === openId ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected font-semibold text-theme-text-primary" : "border-theme-border-rim text-theme-text-secondary hover:bg-theme-subtle"}`}
          >
            {s.name}
          </button>
        ))}
        <Button icon="add" className="ml-auto" onClick={() => setIsAdding(true)}>
          New segment
        </Button>
      </div>

      {open ? (
        <>
          <div className="flex items-center gap-2 text-[12px] text-theme-text-muted">
            Contacts with {describe(open.filter)}
            <button
              type="button"
              onClick={() => {
                deleteSegment(open.id);
                setOpenId(segments.find((s) => s.id !== open.id)?.id ?? "");
              }}
              className="ml-auto text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              Delete segment
            </button>
          </div>
          <ContactTable contacts={inSegment} empty="Nobody matches this segment yet." />
        </>
      ) : (
        <p className="py-10 text-center text-[12.5px] text-theme-text-muted">No segments yet. Save a filter as a segment to reuse it.</p>
      )}

      {isAdding && (
        <SegmentDialog
          onClose={(id) => {
            setIsAdding(false);
            if (id) setOpenId(id);
          }}
        />
      )}
    </div>
  );
}

function SegmentDialog({ onClose }: { onClose: (newId?: string) => void }) {
  const { contacts } = useContacts(); // for the "N contacts match" hint (the 100 most recent)
  const { saveSegment } = useSegmentActions();
  const { labels } = useLabels();
  const { companies: allCompanies } = useCompanies();
  const [name, setName] = useState("");
  const [filter, setFilter] = useState<ContactFilter>({ label: "", city: "", company: "" });
  const [showErrors, setShowErrors] = useState(false);
  const cities = [...new Set(contacts.map((c) => c.city).filter(Boolean))].sort();
  const companies = allCompanies.map((c) => c.name);
  const count = contacts.filter((c) => matchesFilter(c, filter)).length;
  const error = !name.trim() ? "Name is required" : !filter.label && !filter.city && !filter.company ? "Pick at least one condition" : "";

  const pick = (key: keyof ContactFilter, options: string[], label: string) => (
    <FormField label={label}>
      <Select value={filter[key]} onChange={(e) => setFilter({ ...filter, [key]: e.target.value })} className="h-8 w-full" aria-label={label}>
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </Select>
    </FormField>
  );

  return (
    <Dialog
      open
      onClose={() => onClose()}
      title="New segment"
      description={`${count} contact${count === 1 ? "" : "s"} match right now.`}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onClose()}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (error) return setShowErrors(true);
              onClose(await saveSegment(name.trim(), filter));
            }}
          >
            Save segment
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Name" error={showErrors ? error : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. VIP customers in Lahore" className="h-8 w-full" />
        </FormField>
        <div className="grid grid-cols-3 gap-2">
          {pick("label", labels.map((l) => l.title), "Label")}
          {pick("city", cities, "City")}
          {pick("company", companies, "Company")}
        </div>
      </div>
    </Dialog>
  );
}
