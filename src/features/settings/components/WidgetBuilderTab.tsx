"use client";

import { useState } from "react";
import type { Inbox, WidgetLook } from "@/types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";

const DEFAULT_WIDGET: WidgetLook = { color: "#2a78d6", position: "right", title: "Hi there 👋", tagline: "Ask us anything about your order.", replyTime: "minutes" };
const REPLY_TIMES = { minutes: "Usually replies in a few minutes", hours: "Usually replies in a few hours", day: "Usually replies in a day" };
const COLORS = ["#2a78d6", "#1baf7a", "#eb6834", "#6250d6", "#18181b"];

// Website inbox → Widget builder: how the chat bubble looks on the store, with a live preview
export function WidgetBuilderTab({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const [look, setLook] = useState(inbox.widget ?? DEFAULT_WIDGET);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<WidgetLook>) => {
    setLook({ ...look, ...changes });
    setSaved(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <SettingsCard title="Widget look">
        <FormField label="Color">
          <div className="flex items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => change({ color: c })}
                aria-label={`Color ${c}`}
                className={`w-7 h-7 rounded-full cursor-pointer ${look.color === c ? "ring-2 ring-offset-2 ring-offset-theme-card ring-zinc-900 dark:ring-zinc-100" : ""}`}
                style={{ background: c }}
              />
            ))}
            <input type="color" value={look.color} onChange={(e) => change({ color: e.target.value })} aria-label="Custom color" className="w-8 h-8 cursor-pointer bg-transparent" />
          </div>
        </FormField>
        <FormField label="Welcome title">
          <Input value={look.title} onChange={(e) => change({ title: e.target.value })} className="h-8 w-full" />
        </FormField>
        <FormField label="Tagline">
          <Input value={look.tagline} onChange={(e) => change({ tagline: e.target.value })} className="h-8 w-full" />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Reply time">
            <Select value={look.replyTime} onChange={(e) => change({ replyTime: e.target.value as WidgetLook["replyTime"] })} className="h-8 w-full">
              <option value="minutes">In a few minutes</option>
              <option value="hours">In a few hours</option>
              <option value="day">In a day</option>
            </Select>
          </FormField>
          <FormField label="Position">
            <Select value={look.position} onChange={(e) => change({ position: e.target.value as WidgetLook["position"] })} className="h-8 w-full">
              <option value="right">Bottom right</option>
              <option value="left">Bottom left</option>
            </Select>
          </FormField>
        </div>
        <SaveRow
          saved={saved}
          disabled={!look.title.trim()}
          onSave={async () => {
            const isSaved = await updateInbox(inbox.id, { widget: look }); // false = refused (the reason is shown)
            if (!isSaved) return;
            setSaved(true);
          }}
        />
      </SettingsCard>

      {/* Live preview of the open widget on a fake store page */}
      <div className="relative min-h-[420px] rounded-xl border border-theme-border-rim bg-theme-cardalt overflow-hidden" aria-label="Widget preview">
        <p className="p-3 text-[11px] text-theme-text-dim">Preview</p>
        <div className={`absolute bottom-16 w-64 rounded-xl overflow-hidden shadow-xl bg-white dark:bg-zinc-900 border border-theme-border-rim ${look.position === "right" ? "right-4" : "left-4"}`}>
          <div className="p-4 text-white" style={{ background: look.color }}>
            <p className="text-[15px] font-semibold">{look.title || "…"}</p>
            <p className="text-[12px] opacity-90">{look.tagline}</p>
            <p className="mt-2 text-[11px] opacity-80">{REPLY_TIMES[look.replyTime]}</p>
          </div>
          <div className="p-3">
            <div className="h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 px-2 flex items-center text-[11.5px] text-zinc-400">Type your message…</div>
          </div>
        </div>
        <div className={`absolute bottom-3 w-11 h-11 rounded-full shadow-lg flex items-center justify-center text-white ${look.position === "right" ? "right-4" : "left-4"}`} style={{ background: look.color }}>
          <span className="material-symbols-outlined text-[22px]">chat</span>
        </div>
      </div>
    </div>
  );
}
