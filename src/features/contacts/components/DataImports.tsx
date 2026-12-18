"use client";

import { SettingsCard } from "@/features/settings/components/SettingsCard";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useImports } from "../hooks/useContacts";
import { ImportContactsButton } from "./ImportContactsButton";

// Settings → Data: bring contacts in from a CSV file, and see past imports
export function DataImports() {
  const imports = useImports(); // from the backend

  return (
    <div className="space-y-4">
      <SettingsCard title="Import contacts" description="CSV file with a header row. Columns: name, email, phone, city, country. Contacts with an email or phone you already have are skipped.">
        <ImportContactsButton />
      </SettingsCard>

      <SettingsCard title="Import history">
        {imports.length === 0 ? (
          <p className="text-[12px] text-theme-text-muted">No imports yet.</p>
        ) : (
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-theme-text-dim">
                <th className="py-1.5 font-semibold">File</th>
                <th className="py-1.5 font-semibold">Rows</th>
                <th className="py-1.5 font-semibold">Imported</th>
                <th className="py-1.5 font-semibold">Skipped</th>
                <th className="py-1.5 font-semibold">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border-subtle">
              {imports.map((i) => (
                <tr key={i.id}>
                  <td className="py-2 font-mono text-theme-text-primary">{i.fileName}</td>
                  <td className="py-2 text-theme-text-secondary">{i.total}</td>
                  <td className="py-2 text-emerald-700 dark:text-emerald-300">{i.imported}</td>
                  <td className="py-2 text-theme-text-secondary">{i.skipped}</td>
                  <td className="py-2 text-theme-text-muted">
                    <TimeAgo date={i.createdAt} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SettingsCard>
    </div>
  );
}
