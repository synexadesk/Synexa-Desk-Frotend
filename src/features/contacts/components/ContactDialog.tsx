"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Contact } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import type { ContactFields } from "../hooks/useContactStore";
import { useContactActions, useContacts } from "../hooks/useContacts";

const FIELDS: { key: keyof ContactFields; label: string; placeholder: string }[] = [
  { key: "name", label: "Name", placeholder: "Full name" },
  { key: "email", label: "Email", placeholder: "name@example.com" },
  { key: "phone", label: "Phone", placeholder: "+92 300 1234567" },
  { key: "company", label: "Company", placeholder: "Optional" },
  { key: "city", label: "City", placeholder: "Lahore" },
  { key: "country", label: "Country", placeholder: "Pakistan" },
];

// New contact, or edit one
export function ContactDialog({ contact, onClose }: { contact?: Contact; onClose: () => void }) {
  const router = useRouter();
  const { contacts } = useContacts();
  const { saveContact } = useContactActions();
  const [fields, setFields] = useState<ContactFields>({
    name: contact?.name ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
    company: contact?.company ?? "",
    city: contact?.city ?? "",
    country: contact?.country ?? "Pakistan",
  });
  const [showErrors, setShowErrors] = useState(false);

  const email = fields.email.trim().toLowerCase();
  const errors: Partial<Record<keyof ContactFields, string>> = {
    name: !fields.name.trim() ? "Name is required" : "",
    // Email is optional (e.g. a WhatsApp customer has only a phone); when typed it must be valid and not another contact's
    email: !email
      ? ""
      : !/^\S+@\S+\.\S+$/.test(email)
      ? "Enter a valid email"
      : contacts.some((c) => c.email.toLowerCase() === email && c.id !== contact?.id)
      ? "Another contact has this email"
      : "",
  };

  const save = async () => {
    if (errors.name || errors.email) return setShowErrors(true);
    const trimmed = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.trim()])) as ContactFields;
    const id = await saveContact(trimmed, contact?.id).catch(() => null); // errors are shown by the hook
    if (!id) return;
    onClose();
    if (!contact) router.push(`/contacts/${id}`);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={contact ? "Edit contact" : "New contact"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{contact ? "Update" : "Create contact"}</Button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((f) => (
          <FormField key={f.key} label={f.label} error={showErrors ? errors[f.key] : ""}>
            <Input value={fields[f.key]} onChange={(e) => setFields({ ...fields, [f.key]: e.target.value })} placeholder={f.placeholder} className="h-8 w-full" />
          </FormField>
        ))}
      </div>
    </Dialog>
  );
}
