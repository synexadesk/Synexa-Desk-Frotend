"use client";

import Link from "next/link";
import type { Contact } from "@/types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useCustomAttributes } from "@/features/settings/hooks/useCustomAttributes";
import { useContactActions } from "../hooks/useContacts";

// Contact custom attributes from Settings → Custom attributes (saved as you type)
export function ContactAttributes({ contact }: { contact: Contact }) {
  const fields = useCustomAttributes().attributes.filter((a) => a.model === "contact"); // Settings → Custom attributes
  const { setAttribute } = useContactActions();

  return (
    <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
      <h2 className="text-[13.5px] font-semibold text-theme-text-primary">Custom attributes</h2>
      {fields.length === 0 && (
        <p className="text-[12px] text-theme-text-muted">
          None yet. Add them in{" "}
          <Link href="/settings/custom-attributes" className="underline">
            Settings → Custom attributes
          </Link>
          .
        </p>
      )}
      {fields.map((f) => {
        const value = contact.attributes[f.key] ?? "";
        const onChange = (v: string) => setAttribute(contact.id, f.key, v);
        return (
          <label key={f.id} className="grid grid-cols-[110px_1fr] items-center gap-2 text-[12.5px]">
            <span className="text-theme-text-muted">{f.displayName}</span>
            {f.type === "list" ? (
              <Select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-full">
                <option value="">—</option>
                {f.values.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </Select>
            ) : f.type === "checkbox" ? (
              <input type="checkbox" checked={value === "true"} onChange={(e) => onChange(String(e.target.checked))} className="accent-emerald-600 justify-self-start" />
            ) : (
              <Input
                type={f.type === "date" ? "date" : f.type === "number" ? "number" : "text"}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-8 w-full"
              />
            )}
          </label>
        );
      })}
    </section>
  );
}
