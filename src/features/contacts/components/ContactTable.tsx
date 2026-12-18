"use client";

import Link from "next/link";
import type { Contact } from "@/types";
import { UserAvatar } from "@/features/profile/components/UserAvatar";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";

// Table of contacts: name, email, phone, company, location, last activity. Click a name to open the contact.
export function ContactTable({ contacts, empty = "No contacts found." }: { contacts: Contact[]; empty?: string }) {
  return (
    <div className="rounded-xl border border-theme-border-rim bg-theme-card overflow-x-auto">
      <table className="w-full text-[12.5px]">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wider text-theme-text-dim border-b border-theme-border-subtle">
            <th className="px-3 py-2 font-semibold">Name</th>
            <th className="px-3 py-2 font-semibold">Email</th>
            <th className="px-3 py-2 font-semibold">Phone</th>
            <th className="px-3 py-2 font-semibold">Company</th>
            <th className="px-3 py-2 font-semibold">Location</th>
            <th className="px-3 py-2 font-semibold">Last activity</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-theme-border-subtle">
          {contacts.map((c) => (
            <tr key={c.id} className="hover:bg-theme-subtle">
              <td className="px-3 py-2">
                <Link href={`/contacts/${c.id}`} className="flex items-center gap-2 font-medium text-theme-text-primary hover:underline">
                  <UserAvatar name={c.name} status={c.online ? "online" : undefined} size={24} />
                  {c.name}
                  {c.blocked && <span className="px-1 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[10px] font-semibold">Blocked</span>}
                </Link>
              </td>
              <td className="px-3 py-2 text-theme-text-secondary">{c.email}</td>
              <td className="px-3 py-2 text-theme-text-secondary font-mono text-[11.5px]">{c.phone || "—"}</td>
              <td className="px-3 py-2 text-theme-text-secondary">{c.company || "—"}</td>
              <td className="px-3 py-2 text-theme-text-secondary">{[c.city, c.country].filter(Boolean).join(", ") || "—"}</td>
              <td className="px-3 py-2 text-theme-text-muted">
                <TimeAgo date={c.lastActivityAt} />
              </td>
            </tr>
          ))}
          {contacts.length === 0 && (
            <tr>
              <td colSpan={6} className="px-3 py-8 text-center text-theme-text-dim">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
