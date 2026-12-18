"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useSettingsStore } from "@/features/settings/hooks/useSettingsStore";
import { LOCALES, useHelpCenterStore, type Article } from "../hooks/useHelpCenterStore";
import { STATUS_STYLE } from "./ArticleList";

// Write one article: title and text, category and author; save as draft, publish or archive
export function ArticleEditor({ articleId }: { articleId: string }) {
  const router = useRouter();
  const { articles, categories, updateArticle, deleteArticle } = useHelpCenterStore();
  const agents = useSettingsStore((s) => s.agents);
  const log = useSettingsStore((s) => s.log);
  const article = articles.find((a) => a.id === articleId);
  const [draft, setDraft] = useState(article);
  const [message, setMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  if (!article || !draft) {
    return (
      <div className="text-center py-16">
        <p className="text-[14px] font-semibold text-theme-text-primary">Article not found</p>
        <Link href="/help-center" className="text-[12px] underline text-theme-text-primary">
          Back to articles
        </Link>
      </div>
    );
  }

  const change = (changes: Partial<Article>) => {
    setDraft({ ...draft, ...changes });
    setMessage("");
  };
  const save = (status: Article["status"]) => {
    if (!draft.title.trim()) return setMessage("Add a title first.");
    if (status === "published" && !draft.content.trim()) return setMessage("Write the article before publishing.");
    updateArticle(article.id, { ...draft, title: draft.title.trim(), status });
    if (status !== article.status) log(`${status === "published" ? "Published" : status === "archived" ? "Archived" : "Saved as draft"} article "${draft.title.trim()}"`);
    setDraft({ ...draft, status });
    setMessage(status === "published" ? "✓ Published" : status === "archived" ? "✓ Archived" : "✓ Draft saved");
  };
  const sameLocaleCategories = categories.filter((c) => c.portalId === article.portalId && c.locale === article.locale);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/help-center" title="Back to articles" className="w-8 h-8 rounded-lg flex items-center justify-center text-theme-text-muted hover:bg-theme-subtle">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        </Link>
        <span className={`px-1.5 py-0.5 rounded text-[10.5px] font-semibold capitalize ${STATUS_STYLE[draft.status]}`}>{draft.status}</span>
        {message && <span className={`text-[12px] ${message.startsWith("✓") ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"}`}>{message}</span>}
        <span className="ml-auto flex gap-2">
          <Button variant="secondary" icon="save" onClick={() => save("draft")}>
            Save draft
          </Button>
          {draft.status === "published" ? (
            <Button variant="secondary" icon="inventory_2" onClick={() => save("archived")}>
              Archive
            </Button>
          ) : (
            <Button icon="public" onClick={() => save("published")}>
              Publish
            </Button>
          )}
          <Button variant="danger-outline" icon="delete" onClick={() => setIsDeleting(true)}>
            Delete
          </Button>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-4">
        <div className="space-y-3">
          <input value={draft.title} onChange={(e) => change({ title: e.target.value })} placeholder="Article title" aria-label="Article title" className="w-full bg-transparent text-[22px] font-bold text-theme-text-primary placeholder:text-theme-text-dim focus:outline-none" />
          <textarea
            value={draft.content}
            onChange={(e) => change({ content: e.target.value })}
            placeholder="Write the answer here. Leave an empty line between paragraphs."
            aria-label="Article text"
            className="w-full min-h-[360px] p-3 rounded-xl bg-theme-card border border-theme-border-rim text-[13.5px] leading-relaxed text-theme-text-primary focus:outline-none resize-y"
          />
        </div>
        <aside className="space-y-3">
          <FormField label="Category">
            <Select value={draft.categoryId} onChange={(e) => change({ categoryId: e.target.value })} className="h-8 w-full">
              <option value="">No category</option>
              {sameLocaleCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Author">
            <Select value={draft.author} onChange={(e) => change({ author: e.target.value })} className="h-8 w-full">
              {agents.map((a) => (
                <option key={a.id}>{a.name}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Language">
            <Input value={LOCALES[article.locale] ?? article.locale} disabled className="h-8 w-full" />
          </FormField>
          <p className="text-[11.5px] text-theme-text-muted">{article.views} views</p>
        </aside>
      </div>

      <ConfirmDialog
        open={isDeleting}
        title="Delete this article?"
        description="It disappears from the Help Center. This can't be undone."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          deleteArticle(article.id);
          router.push("/help-center");
        }}
        onCancel={() => setIsDeleting(false)}
      />
    </div>
  );
}
