"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { formatDate } from "@/lib/format";
import { useSaBannerActions, useSaBanners, type SaBanner } from "../hooks/useSuperAdmin";
import { SaCard, SaHeader, SaLoading } from "./SuperAdminShell";

const LEVEL_COLORS: Record<SaBanner["level"], string> = {
  info: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  critical: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

// Super Admin → Platform banners: a notice shown at the top of the app to every logged-in user
export function SaBanners() {
  const { data: banners, isLoading, error } = useSaBanners();
  const { updateBanner, deleteBanner } = useSaBannerActions();
  const [editing, setEditing] = useState<SaBanner | "new" | null>(null);

  return (
    <div>
      <SaHeader
        title="Platform banners"
        description="A notice at the top of the app for everyone who is logged in (for example: planned maintenance)."
        actions={<Button icon="add" onClick={() => setEditing("new")}>New banner</Button>}
      />
      <SaLoading isLoading={isLoading} error={error} />
      <div className="px-6 pb-6">
        <SaCard>
          <ul className="divide-y divide-theme-border-subtle">
            {banners?.map((banner) => (
              <li key={banner.id} className="flex items-center gap-3 py-2.5">
                <span className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold capitalize ${LEVEL_COLORS[banner.level]}`}>{banner.level}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] text-theme-text-primary">{banner.message}</p>
                  <p className="text-[11px] text-theme-text-muted">{whenText(banner)}</p>
                </div>
                <Switch checked={banner.active} onCheckedChange={(active) => updateBanner({ id: banner.id, changes: { active } })} label="Show this banner" />
                <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(banner)} />
                <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => deleteBanner(banner.id)} />
              </li>
            ))}
            {banners?.length === 0 && <li className="py-3 text-[12px] text-theme-text-dim">No banners yet.</li>}
          </ul>
        </SaCard>
      </div>
      {editing && <BannerDialog key={editing === "new" ? "new" : editing.id} banner={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function whenText(banner: SaBanner) {
  if (!banner.starts_at && !banner.ends_at) return banner.active ? "Showing now" : "Switched off";
  const from = banner.starts_at ? `from ${formatDate(banner.starts_at)}` : "";
  const until = banner.ends_at ? `until ${formatDate(banner.ends_at)}` : "";
  return `${banner.active ? "" : "Switched off · "}${[from, until].filter(Boolean).join(" ")}`;
}

// <input type="datetime-local"> wants "2026-12-09T14:30" in the browser's time
const toInput = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
const toIso = (value: string) => (value ? new Date(value).toISOString() : undefined);

function BannerDialog({ banner, onClose }: { banner?: SaBanner; onClose: () => void }) {
  const { createBanner, updateBanner } = useSaBannerActions();
  const [message, setMessage] = useState(banner?.message ?? "");
  const [level, setLevel] = useState<SaBanner["level"]>(banner?.level ?? "info");
  const [active, setActive] = useState(banner?.active ?? true);
  const [startsAt, setStartsAt] = useState(toInput(banner?.starts_at ?? null));
  const [endsAt, setEndsAt] = useState(toInput(banner?.ends_at ?? null));

  const save = async () => {
    const body = { message: message.trim(), level, active, starts_at: toIso(startsAt), ends_at: toIso(endsAt) };
    const ok = await (banner ? updateBanner({ id: banner.id, changes: body }) : createBanner(body)).then(() => true, () => false);
    if (ok) onClose();
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={banner ? "Edit banner" : "New banner"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button disabled={!message.trim()} onClick={save}>{banner ? "Update" : "Create"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Message">
          <Input value={message} maxLength={500} onChange={(e) => setMessage(e.target.value)} placeholder="Planned maintenance tonight at 11 PM" className="h-8 w-full" />
        </FormField>
        <FormField label="Style">
          <Select value={level} onChange={(e) => setLevel(e.target.value as SaBanner["level"])} className="h-8 w-full">
            <option value="info">Info (blue)</option>
            <option value="warning">Warning (yellow)</option>
            <option value="critical">Critical (red)</option>
          </Select>
        </FormField>
        <div className="grid grid-cols-2 gap-2">
          <FormField label="Show from (optional)">
            <Input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="h-8 w-full" />
          </FormField>
          <FormField label="Show until (optional)">
            <Input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="h-8 w-full" />
          </FormField>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] text-theme-text-primary">Switched on</span>
          <Switch checked={active} onCheckedChange={setActive} label="Switched on" />
        </div>
      </div>
    </Dialog>
  );
}
