"use client";

import Link from "next/link";
import { UserAvatar } from "@/features/profile/components/UserAvatar";
import { useActiveContacts } from "../hooks/useContacts";
import { EmptyState } from "@/components/common/EmptyState";

// Contacts → Active: people on the store right now (the chat widget sees them)
export function ActiveContacts() {
  const online = useActiveContacts().contacts.filter((c) => !c.blocked); // from the backend, every 15 seconds

  if (online.length === 0) return <EmptyState icon="person_off" title="Nobody is online" message="Shoppers show up here while they browse the store with the chat widget." className="rounded-xl border border-dashed border-theme-border-rim" />;

  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {online.map((c) => (
        <li key={c.id}>
          <Link href={`/contacts/${c.id}`} className="flex items-center gap-3 p-3 rounded-xl bg-theme-card border border-theme-border-rim hover:bg-theme-subtle">
            <UserAvatar name={c.name} status="online" size={36} />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-theme-text-primary">{c.name}</p>
              <p className="text-[11.5px] text-theme-text-muted truncate">{c.email}</p>
              {c.currentPage && (
                <p className="text-[11.5px] text-theme-text-secondary truncate">
                  Viewing <span className="font-mono">{c.currentPage}</span>
                </p>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
