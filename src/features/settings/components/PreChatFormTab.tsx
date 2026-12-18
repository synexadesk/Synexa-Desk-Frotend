"use client";

import { useState } from "react";
import type { Inbox, PreChatField } from "@/types";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";

const DEFAULT_PRECHAT: NonNullable<Inbox["preChat"]> = {
  enabled: false,
  message: "Share your details so we can help you faster.",
  fields: [
    { key: "name", label: "Full name", enabled: true, required: true },
    { key: "email", label: "Email", enabled: true, required: true },
    { key: "phone", label: "Phone number", enabled: false, required: false },
  ],
};

// Website inbox → Pre-chat form: ask visitors for their details before the chat starts
export function PreChatFormTab({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const [form, setForm] = useState(inbox.preChat ?? DEFAULT_PRECHAT);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<typeof form>) => {
    setForm({ ...form, ...changes });
    setSaved(false);
  };
  const changeField = (key: PreChatField["key"], changes: Partial<PreChatField>) =>
    change({ fields: form.fields.map((f) => (f.key === key ? { ...f, ...changes, required: (changes.enabled ?? f.enabled) && (changes.required ?? f.required) } : f)) });

  const noneShown = form.enabled && !form.fields.some((f) => f.enabled);

  return (
    <SettingsCard title="Pre-chat form" description="Visitors fill this in before their first message, so every ticket has a name and a way to reach them.">
      <label className="flex items-center gap-2 cursor-pointer">
        <Switch checked={form.enabled} onCheckedChange={(on) => change({ enabled: on })} label="Enable pre-chat form" />
        <span className="text-[12.5px] text-theme-text-primary">Enable pre-chat form</span>
      </label>
      {form.enabled && (
        <>
          <FormField label="Message above the form">
            <textarea
              rows={2}
              value={form.message}
              onChange={(e) => change({ message: e.target.value })}
              className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
            />
          </FormField>
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-theme-text-dim">
                <th className="py-1.5 font-semibold">Field</th>
                <th className="py-1.5 font-semibold text-center w-24">Show</th>
                <th className="py-1.5 font-semibold text-center w-24">Required</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border-subtle">
              {form.fields.map((f) => (
                <tr key={f.key}>
                  <td className="py-2 text-theme-text-primary">{f.label}</td>
                  <td className="py-2 text-center">
                    <input type="checkbox" checked={f.enabled} onChange={(e) => changeField(f.key, { enabled: e.target.checked })} aria-label={`Show ${f.label}`} className="accent-emerald-600" />
                  </td>
                  <td className="py-2 text-center">
                    <input type="checkbox" checked={f.required} disabled={!f.enabled} onChange={(e) => changeField(f.key, { required: e.target.checked })} aria-label={`Require ${f.label}`} className="accent-emerald-600" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {noneShown && <p className="text-[11.5px] text-rose-500">Show at least one field, or turn the form off.</p>}
        </>
      )}
      <SaveRow
        saved={saved}
        disabled={noneShown}
        onSave={async () => {
          const isSaved = await updateInbox(inbox.id, { preChat: form }); // false = refused (the reason is shown)
          if (!isSaved) return;
          setSaved(true);
        }}
      />
    </SettingsCard>
  );
}
