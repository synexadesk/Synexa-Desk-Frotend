"use client";

import type { Contact } from "@/types";
import { useContactActions } from "../hooks/useContacts";
import { useLabels } from "@/features/settings/hooks/useLabels";

// Click a label to add it to the contact or remove it (labels come from Settings → Labels)
export function ContactLabels({ contact }: { contact: Contact }) {
  const { labels } = useLabels(); // from the backend
  const { toggleLabel } = useContactActions();

  return (
    <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
      <h2 className="text-[13.5px] font-semibold text-theme-text-primary">Labels</h2>
      <div className="flex flex-wrap gap-1.5">
        {labels.map((l) => {
          const on = contact.labels.includes(l.title);
          return (
            <button
              key={l.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggleLabel(contact.id, l.title)}
              className={`flex items-center gap-1.5 h-6 px-2 rounded-full border text-[11.5px] cursor-pointer ${on ? "border-theme-border-rim bg-theme-selected text-theme-text-primary font-semibold" : "border-dashed border-theme-border-rim text-theme-text-muted hover:bg-theme-subtle"}`}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: l.color }} />
              {l.title}
            </button>
          );
        })}
      </div>
    </section>
  );
}
