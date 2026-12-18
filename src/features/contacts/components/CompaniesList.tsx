"use client";

import { useState } from "react";
import Link from "next/link";
import { SearchInput } from "@/components/common/SearchInput";
import { EmptyState } from "@/components/common/EmptyState";
import { useCompanies, useCompanyContacts } from "../hooks/useContacts";

// Companies: the businesses your customers work for (from the backend).
// A contact joins one in its edit dialog, or by itself when its work email has the company's domain.
export function CompaniesList() {
  const { companies, isLoading } = useCompanies();
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const query = search.trim().toLowerCase();
  const shown = companies.filter((c) => !query || c.name.toLowerCase().includes(query) || c.domain.toLowerCase().includes(query));

  return (
    <div className="space-y-3">
      <SearchInput value={search} onChange={setSearch} placeholder="Search companies..." />
      {isLoading ? (
        <p className="text-[12.5px] text-theme-text-muted">Loading…</p>
      ) : shown.length === 0 ? (
        <EmptyState
          icon="domain"
          title="No companies"
          message="Type a company name when you add or edit a contact. Customers with that company's email domain join it by themselves."
          className="rounded-xl border border-dashed border-theme-border-rim"
        />
      ) : (
        <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
          {shown.map((co) => (
            <li key={co.id}>
              <button
                type="button"
                onClick={() => setOpenId(openId === co.id ? null : co.id)}
                aria-expanded={openId === co.id}
                className="w-full flex items-center gap-3 p-3 text-left hover:bg-theme-subtle cursor-pointer"
              >
                <span className="w-8 h-8 rounded-lg bg-theme-subtle flex items-center justify-center text-[13px] font-bold text-theme-text-primary">{co.name[0].toUpperCase()}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] font-semibold text-theme-text-primary">{co.name}</span>
                  <span className="block text-[11.5px] text-theme-text-muted font-mono">{co.domain || "no domain"}</span>
                </span>
                <span className="text-[12px] text-theme-text-secondary w-24">
                  {co.contactCount} contact{co.contactCount === 1 ? "" : "s"}
                </span>
                <span className="material-symbols-outlined text-[18px] text-theme-text-muted">{openId === co.id ? "expand_less" : "expand_more"}</span>
              </button>
              {openId === co.id && <CompanyContacts companyId={co.id} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CompanyContacts({ companyId }: { companyId: string }) {
  const contacts = useCompanyContacts(companyId);
  return (
    <ul className="px-14 pb-3 space-y-1">
      {contacts.map((p) => (
        <li key={p.id}>
          <Link href={`/contacts/${p.id}`} className="text-[12.5px] text-theme-text-primary hover:underline">
            {p.name}
          </Link>
          {p.email && <span className="text-[11.5px] text-theme-text-muted"> · {p.email}</span>}
        </li>
      ))}
      {contacts.length === 0 && <li className="text-[12px] text-theme-text-muted">No contacts yet.</li>}
    </ul>
  );
}
