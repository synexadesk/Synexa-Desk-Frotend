"use client";

import { useState } from "react";
import { useContacts } from "../hooks/useContacts";
import { useLabels } from "@/features/settings/hooks/useLabels";
import { ContactTable } from "./ContactTable";

// Contacts → Tagged with: one entry per label; pick a label to see its contacts
export function TaggedContacts() {
  const { labels } = useLabels();
  const { contacts } = useContacts(); // from the backend
  // Nothing picked yet = the first label (the labels may still be loading on the first render)
  const [pickedLabel, setLabel] = useState("");
  const label = pickedLabel || labels[0]?.title || "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Labels">
        {labels.map((l) => (
          <button
            key={l.id}
            type="button"
            role="tab"
            aria-selected={label === l.title}
            onClick={() => setLabel(l.title)}
            className={`flex items-center gap-1.5 h-7 px-2.5 rounded-full border text-[12px] cursor-pointer ${label === l.title ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected font-semibold text-theme-text-primary" : "border-theme-border-rim text-theme-text-secondary hover:bg-theme-subtle"}`}
          >
            <span className="w-2 h-2 rounded-full" style={{ background: l.color }} />
            {l.title}
            <span className="text-theme-text-muted">{contacts.filter((c) => c.labels.includes(l.title)).length}</span>
          </button>
        ))}
      </div>
      <ContactTable contacts={contacts.filter((c) => c.labels.includes(label))} empty={`No contacts with the ${label} label.`} />
    </div>
  );
}
