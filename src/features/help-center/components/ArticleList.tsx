"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SearchInput } from "@/components/common/SearchInput";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useMe } from "@/features/profile/hooks/useProfile";
import { LOCALES, useCurrentPortal, useHelpCenterStore, type Article } from "../hooks/useHelpCenterStore";

const TABS = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Drafts" },
  { id: "archived", label: "Archived" },
] as const;

export const STATUS_STYLE: Record<Article["status"], string> = {
  published: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  draft: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  archived: "bg-theme-subtle text-theme-text-muted",
};

// Help Center → Articles: list with status tabs, language and search; New article opens the editor
export function ArticleList() {
  const router = useRouter();
  const portal = useCurrentPortal();
  const { articles, categories, newArticle } = useHelpCenterStore();
  const { me } = useMe();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const [locale, setLocale] = useState(portal.defaultLocale);
  const [search, setSearch] = useState("");

  const inPortal = articles.filter((a) => a.portalId === portal.id && (portal.locales.includes(locale) ? a.locale === locale : a.locale === portal.defaultLocale));
  const q = search.trim().toLowerCase();
  const shown = inPortal.filter((a) => tab === "all" || a.status === tab).filter((a) => !q || `${a.title} ${a.content}`.toLowerCase().includes(q));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1 p-0.5 rounded-lg bg-theme-card border border-theme-border-subtle" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`px-2.5 h-7 rounded text-[12px] cursor-pointer ${tab === t.id ? "bg-theme-subtle font-semibold text-theme-text-primary" : "text-theme-text-muted"}`}>
              {t.label} <span className="text-theme-text-dim">{t.id === "all" ? inPortal.length : inPortal.filter((a) => a.status === t.id).length}</span>
            </button>
          ))}
        </div>
        <Select value={portal.locales.includes(locale) ? locale : portal.defaultLocale} onChange={(e) => setLocale(e.target.value)} aria-label="Language" className="h-8">
          {portal.locales.map((l) => (
            <option key={l} value={l}>
              {LOCALES[l]}
            </option>
          ))}
        </Select>
        <SearchInput value={search} onChange={setSearch} placeholder="Search articles..." />
        <Button icon="add" className="ml-auto" onClick={() => router.push(`/help-center/articles/${newArticle(portal.locales.includes(locale) ? locale : portal.defaultLocale, me?.name ?? "Alex Mercer")}`)}>
          New article
        </Button>
      </div>

      <ul className="rounded-xl border border-theme-border-rim bg-theme-card divide-y divide-theme-border-subtle">
        {shown.map((a) => (
          <li key={a.id}>
            <Link href={`/help-center/articles/${a.id}`} className="flex items-center gap-3 p-3 hover:bg-theme-subtle">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-theme-text-primary truncate">{a.title || "Untitled"}</p>
                <p className="text-[11.5px] text-theme-text-muted">
                  {categories.find((c) => c.id === a.categoryId)?.name ?? "No category"} · {a.author}
                </p>
              </div>
              <span className={`px-1.5 py-0.5 rounded text-[10.5px] font-semibold capitalize ${STATUS_STYLE[a.status]}`}>{a.status}</span>
              <span className="w-20 text-right text-[11.5px] text-theme-text-muted tabular-nums">{a.views} views</span>
              <TimeAgo date={a.updatedAt} className="w-16 text-right text-[11px] text-theme-text-dim" />
            </Link>
          </li>
        ))}
        {shown.length === 0 && <li className="p-8 text-center text-[12.5px] text-theme-text-dim">No articles here.</li>}
      </ul>
    </div>
  );
}
