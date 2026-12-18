"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { LOCALES, useCurrentPortal, useHelpCenterStore, type HelpCategory } from "../hooks/useHelpCenterStore";

const ICONS = ["local_shipping", "assignment_return", "straighten", "payments", "help", "redeem", "inventory_2", "support_agent"];

// Help Center → Categories: group articles, per language
export function CategoryList() {
  const portal = useCurrentPortal();
  const { categories, articles, deleteCategory } = useHelpCenterStore();
  const [locale, setLocale] = useState(portal.defaultLocale);
  const [editing, setEditing] = useState<HelpCategory | "new" | null>(null);
  const [toDelete, setToDelete] = useState<HelpCategory | null>(null);
  const current = portal.locales.includes(locale) ? locale : portal.defaultLocale;
  const list = categories.filter((c) => c.portalId === portal.id && c.locale === current);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Select value={current} onChange={(e) => setLocale(e.target.value)} aria-label="Language" className="h-8">
          {portal.locales.map((l) => (
            <option key={l} value={l}>
              {LOCALES[l]}
            </option>
          ))}
        </Select>
        <Button icon="add" className="ml-auto" onClick={() => setEditing("new")}>
          New category
        </Button>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {list.map((c) => (
          <li key={c.id} className="p-3 rounded-xl bg-theme-card border border-theme-border-rim flex items-start gap-3">
            <span className="material-symbols-outlined text-[22px] text-theme-text-muted">{c.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-theme-text-primary">{c.name}</p>
              <p className="text-[11.5px] text-theme-text-muted">{c.description}</p>
              <p className="text-[11px] text-theme-text-dim">{articles.filter((a) => a.categoryId === c.id).length} articles</p>
            </div>
            <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(c)} />
            <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(c)} />
          </li>
        ))}
        {list.length === 0 && <li className="p-8 text-center text-[12.5px] text-theme-text-dim md:col-span-2">No categories in {LOCALES[current]} yet.</li>}
      </ul>

      {editing && <CategoryDialog key={editing === "new" ? "new" : editing.id} category={editing === "new" ? undefined : editing} locale={current} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        description="Its articles stay, without a category."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) deleteCategory(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function CategoryDialog({ category, locale, onClose }: { category?: HelpCategory; locale: string; onClose: () => void }) {
  const saveCategory = useHelpCenterStore((s) => s.saveCategory);
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [icon, setIcon] = useState(category?.icon ?? ICONS[0]);
  const [showError, setShowError] = useState(false);

  return (
    <Dialog
      open
      onClose={onClose}
      title={category ? "Edit category" : "New category"}
      description={`Language: ${LOCALES[locale]}`}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (!name.trim()) return setShowError(true);
              saveCategory({ id: category?.id, locale, name: name.trim(), description: description.trim(), icon });
              onClose();
            }}
          >
            {category ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Name" error={showError && !name.trim() ? "Name is required" : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} className="h-8 w-full" />
        </FormField>
        <FormField label="Description">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} className="h-8 w-full" />
        </FormField>
        <FormField label="Icon">
          <div className="flex flex-wrap gap-1.5">
            {ICONS.map((i) => (
              <button key={i} type="button" onClick={() => setIcon(i)} aria-label={i} aria-pressed={icon === i} className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${icon === i ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected" : "border-theme-border-rim"}`}>
                <span className="material-symbols-outlined text-[18px]">{i}</span>
              </button>
            ))}
          </div>
        </FormField>
      </div>
    </Dialog>
  );
}
