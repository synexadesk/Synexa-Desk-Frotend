"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/AuthProvider";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { UserAvatar } from "@/features/profile/components/UserAvatar";
import { useContact, useContactActions } from "../hooks/useContacts";
import { ContactDialog } from "./ContactDialog";
import { MergeContactDialog } from "./MergeContactDialog";
import { ContactAttributes } from "./ContactAttributes";
import { ContactLabels } from "./ContactLabels";
import { ContactTickets } from "./ContactTickets";
import { ContactNotes } from "./ContactNotes";

// One contact: details, attributes, labels, their tickets and notes. Edit, merge, block or delete.
export function ContactDetail({ contactId }: { contactId: string }) {
  const router = useRouter();
  const { contact, isLoading } = useContact(contactId); // from the backend
  const { setBlocked, deleteContact } = useContactActions();
  const [dialog, setDialog] = useState<"edit" | "merge" | "delete" | null>(null);
  const isAdmin = useAuth().user?.accessRole === "admin"; // only administrators may delete a contact

  if (isLoading) return <p className="p-6 text-[12px] text-theme-text-dim">Loading contact…</p>;

  if (!contact) {
    return (
      <div className="text-center py-16">
        <p className="text-[14px] font-semibold text-theme-text-primary">Contact not found</p>
        <Link href="/contacts" className="text-[12px] underline text-theme-text-primary">
          Back to contacts
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/contacts" title="Back to contacts" className="w-8 h-8 rounded-lg flex items-center justify-center text-theme-text-muted hover:bg-theme-subtle">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        </Link>
        <UserAvatar name={contact.name} status={contact.online ? "online" : undefined} size={44} />
        <div className="flex-1 min-w-0">
          <p className="flex items-center gap-2 text-[16px] font-semibold text-theme-text-primary">
            {contact.name}
            {contact.blocked && <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[10.5px] font-semibold">Blocked</span>}
          </p>
          <p className="text-[12px] text-theme-text-muted">
            {contact.email}
            {contact.phone && ` · ${contact.phone}`}
            {contact.online && contact.currentPage && <> · Online now on {contact.currentPage}</>}
          </p>
        </div>
        <Button variant="secondary" size="sm" icon="edit" onClick={() => setDialog("edit")}>
          Edit
        </Button>
        <Button variant="secondary" size="sm" icon="merge" onClick={() => setDialog("merge")}>
          Merge
        </Button>
        <Button variant="secondary" size="sm" icon={contact.blocked ? "lock_open" : "block"} onClick={() => setBlocked(contact.id, !contact.blocked)}>
          {contact.blocked ? "Unblock" : "Block"}
        </Button>
        {isAdmin && (
          <Button variant="danger-outline" size="sm" icon="delete" onClick={() => setDialog("delete")}>
            Delete
          </Button>
        )}
      </div>
      {contact.blocked && <p className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/30 text-[12px] text-rose-700 dark:text-rose-300">Blocked: new messages from this contact are ignored — no tickets, no notifications.</p>}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-4">
        <div className="space-y-4">
          <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim">
            <h2 className="text-[13.5px] font-semibold text-theme-text-primary mb-2">Details</h2>
            <dl className="grid grid-cols-[90px_1fr] gap-y-1.5 text-[12.5px]">
              <dt className="text-theme-text-muted">Company</dt>
              <dd className="text-theme-text-primary">{contact.company || "—"}</dd>
              <dt className="text-theme-text-muted">Location</dt>
              <dd className="text-theme-text-primary">{[contact.city, contact.country].filter(Boolean).join(", ") || "—"}</dd>
            </dl>
          </section>
          <ContactAttributes contact={contact} />
          <ContactLabels contact={contact} />
        </div>
        <div className="space-y-4">
          <ContactTickets contactId={contact.id} />
          <ContactNotes contact={contact} />
        </div>
      </div>

      {dialog === "edit" && <ContactDialog contact={contact} onClose={() => setDialog(null)} />}
      {dialog === "merge" && <MergeContactDialog contact={contact} onClose={() => setDialog(null)} />}
      <ConfirmDialog
        open={dialog === "delete"}
        title={`Delete ${contact.name}?`}
        description="Their tickets stay, but the contact details and notes are removed."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          deleteContact(contact.id);
          router.push("/contacts");
        }}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
