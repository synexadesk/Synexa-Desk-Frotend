"use client";

import { useState } from "react";
import type { Contact } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useContactActions, useContacts } from "../hooks/useContacts";

// Merge a duplicate into this contact. Likely duplicates (same phone or same name start) are listed first.
export function MergeContactDialog({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const { contacts, isLoading } = useContacts();
  const { mergeContacts } = useContactActions();
  const [isMerging, setIsMerging] = useState(false);
  const others = contacts.filter((c) => c.id !== contact.id);
  const isLikely = (c: Contact) => (!!contact.phone && c.phone === contact.phone) || c.name.split(" ")[0] === contact.name.split(" ")[0];
  const sorted = [...others.filter(isLikely), ...others.filter((c) => !isLikely(c))];
  // Nothing picked yet = the first suggestion (the list may still be loading when the dialog opens)
  const [pickedId, setDupId] = useState("");
  const dupId = pickedId || sorted[0]?.id || "";
  const dup = contacts.find((c) => c.id === dupId);

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Merge into ${contact.name}`}
      description="The duplicate's tickets, labels, notes and missing details move here, then the duplicate is removed."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!dup || isMerging}
            onClick={async () => {
              setIsMerging(true);
              await mergeContacts(contact.id, dupId).then(onClose, () => setIsMerging(false));
            }}
          >
            {isMerging ? "Merging…" : "Merge contacts"}
          </Button>
        </div>
      }
    >
      <FormField label="Duplicate to merge and remove" help={isLoading ? "Loading contacts…" : undefined}>
        <Select value={dupId} onChange={(e) => setDupId(e.target.value)} className="h-8 w-full" aria-label="Duplicate contact">
          {sorted.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · {c.email}
              {isLikely(c) ? " (likely duplicate)" : ""}
            </option>
          ))}
        </Select>
      </FormField>
    </Dialog>
  );
}
