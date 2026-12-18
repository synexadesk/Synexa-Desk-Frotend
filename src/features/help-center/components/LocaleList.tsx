"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { LOCALES, useCurrentPortal, useHelpCenterStore } from "../hooks/useHelpCenterStore";

// Help Center → Locales: the portal's languages, the default one, and article counts
export function LocaleList() {
  const portal = useCurrentPortal();
  const { articles, updatePortal } = useHelpCenterStore();
  const missing = Object.keys(LOCALES).filter((l) => !portal.locales.includes(l));
  const [toAdd, setToAdd] = useState(missing[0] ?? "");

  return (
    <div className="space-y-3">
      <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
        {portal.locales.map((l) => {
          const count = articles.filter((a) => a.portalId === portal.id && a.locale === l).length;
          return (
            <li key={l} className="flex items-center gap-3 p-3">
              <span className="w-10 font-mono text-[12px] text-theme-text-muted">{l}</span>
              <span className="flex-1 text-[13px] font-medium text-theme-text-primary">
                {LOCALES[l]}
                {l === portal.defaultLocale && <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-semibold">Default</span>}
              </span>
              <span className="text-[12px] text-theme-text-muted">{count} articles</span>
              {l !== portal.defaultLocale && (
                <>
                  <Button variant="ghost" size="sm" onClick={() => updatePortal({ defaultLocale: l })}>
                    Make default
                  </Button>
                  <Button variant="ghost" size="sm" disabled={count > 0} title={count > 0 ? "Delete or move its articles first" : undefined} onClick={() => updatePortal({ locales: portal.locales.filter((x) => x !== l) })}>
                    Remove
                  </Button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {missing.length > 0 && (
        <div className="flex items-center gap-2">
          <Select value={missing.includes(toAdd) ? toAdd : missing[0]} onChange={(e) => setToAdd(e.target.value)} aria-label="Language to add" className="h-8">
            {missing.map((l) => (
              <option key={l} value={l}>
                {LOCALES[l]}
              </option>
            ))}
          </Select>
          <Button variant="secondary" icon="add" onClick={() => updatePortal({ locales: [...portal.locales, missing.includes(toAdd) ? toAdd : missing[0]] })}>
            Add language
          </Button>
        </div>
      )}
    </div>
  );
}
