"use client";

import { useState } from "react";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { SettingsCard } from "@/features/settings/components/SettingsCard";
import { useProfile, useProfileActions } from "../hooks/useProfile";

const FONT_SIZES = [
  { id: "small", label: "Small" },
  { id: "default", label: "Default" },
  { id: "large", label: "Large" },
] as const;

const HOTKEYS = [
  { id: "enter", title: "Enter", text: "Enter sends. Shift + Enter adds a new line." },
  { id: "cmd_enter", title: "Cmd/Ctrl + Enter", text: "Cmd/Ctrl + Enter sends. Enter adds a new line." },
] as const;

const choiceClass = (active: boolean) =>
  `rounded-lg border text-left cursor-pointer ${active ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected" : "border-theme-border-rim hover:bg-theme-subtle"}`;

// Interface (font size, language), send hotkey and message signature. Changes are saved right away.
export function PreferencesTab() {
  const { profile, isLoading } = useProfile();
  const { updateProfile: update } = useProfileActions();
  const { fontSize, language, sendHotkey, signature, signatureEnabled } = profile;
  const [signatureDraft, setSignatureDraft] = useState<string | null>(null); // null = not edited yet
  const [signatureSaved, setSignatureSaved] = useState(false);
  if (isLoading) return <p className="text-[12.5px] text-theme-text-muted">Loading…</p>;

  return (
    <div className="space-y-4">
      <SettingsCard title="Interface" description="How OmniDesk looks for you.">
        <FormField label="Font size">
          <div className="grid grid-cols-3 gap-2 max-w-sm" role="radiogroup" aria-label="Font size">
            {FONT_SIZES.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={fontSize === f.id} onClick={() => update({ fontSize: f.id })} className={`${choiceClass(fontSize === f.id)} h-8 text-center text-[12px] text-theme-text-primary`}>
                {f.label}
              </button>
            ))}
          </div>
        </FormField>
        <FormField label="Language" help="Only English is available for now.">
          <Select value={language} onChange={(e) => update({ language: e.target.value })} className="h-8 w-48 block">
            <option value="en">English</option>
          </Select>
        </FormField>
      </SettingsCard>

      <SettingsCard title="Send reply with" description="The key that sends your reply in a ticket.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2" role="radiogroup" aria-label="Send reply with">
          {HOTKEYS.map((h) => (
            <button key={h.id} type="button" role="radio" aria-checked={sendHotkey === h.id} onClick={() => update({ sendHotkey: h.id })} className={`${choiceClass(sendHotkey === h.id)} p-3`}>
              <span className="block text-[12.5px] font-semibold text-theme-text-primary">{h.title}</span>
              <span className="block text-[11.5px] text-theme-text-muted">{h.text}</span>
            </button>
          ))}
        </div>
      </SettingsCard>

      <SettingsCard title="Message signature" description="Added to the end of your public replies (not internal notes).">
        <textarea
          rows={4}
          value={signatureDraft ?? signature}
          onChange={(e) => {
            setSignatureDraft(e.target.value);
            setSignatureSaved(false);
          }}
          aria-label="Message signature"
          className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
        />
        <label className="flex items-center gap-2 cursor-pointer">
          <Switch checked={signatureEnabled} onCheckedChange={(on) => update({ signatureEnabled: on })} label="Add signature to my replies" />
          <span className="text-[12.5px] text-theme-text-primary">Add signature to my replies</span>
        </label>
        <div className="flex items-center gap-3">
          <Button
            icon="save"
            size="sm"
            onClick={() => {
              update({ signature: (signatureDraft ?? signature).trim() });
              setSignatureSaved(true);
            }}
          >
            Save signature
          </Button>
          {signatureSaved && <span className="text-[12px] text-emerald-600 dark:text-emerald-400">✓ Signature saved</span>}
        </div>
      </SettingsCard>
    </div>
  );
}
