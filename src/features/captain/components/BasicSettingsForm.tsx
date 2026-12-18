"use client";

import { useState } from "react";
import type { Assistant } from "@/types";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { FormField } from "@/components/common/FormField";
import { SettingsSection } from "./SettingsSection";
import { AssistantAvatar } from "./AssistantAvatar";
import { SaveBar } from "./SaveBar";

const FEATURES: { key: keyof Assistant["features"]; label: string }[] = [
  { key: "conversationFaqs", label: "Generate FAQs from resolved conversations" },
  { key: "memories", label: "Capture key details as memories from customer interactions." },
  { key: "citations", label: "Include source citations in responses" },
  { key: "contactAttributes", label: "Allow access to contact information" },
];

const textareaClass =
  "w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary leading-relaxed focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-y";

// Settings → Basic: avatar, name, description, product, instructions, features
export function BasicSettingsForm() {
  const { currentAssistant: assistant } = useCaptainAssistants();
  if (!assistant) return null;
  // key = start fresh when another assistant is picked
  return <Form key={assistant.id} assistant={assistant} />;
}

function Form({ assistant }: { assistant: Assistant }) {
  const { updateAssistant } = useCaptainActions();
  const [draft, setDraft] = useState(assistant);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<Assistant>) => {
    setDraft({ ...draft, ...changes });
    setSaved(false);
  };

  const pickAvatar = (file?: File) => {
    if (file) change({ avatarUrl: URL.createObjectURL(file) }); // preview only, not uploaded anywhere yet
  };

  const isValid = draft.name.trim() && draft.description.trim() && draft.productName.trim();

  const save = async () => {
    if (!isValid) return;
    if (await updateAssistant(assistant.id, draft)) setSaved(true);
  };

  return (
    <div className="space-y-6">
      <SettingsSection title="Basic Information" description="Name your assistant, describe its purpose, and specify the product it supports.">
        <div className="flex items-center gap-3">
          <AssistantAvatar assistant={draft} size={48} />
          <div className="space-y-1">
            <p className="text-[12px] font-medium text-theme-text-primary">Avatar</p>
            <div className="flex gap-2">
              <label className="h-7 px-2.5 flex items-center rounded-lg border border-theme-border-rim bg-theme-card text-[11.5px] font-semibold text-theme-text-primary cursor-pointer hover:bg-theme-subtle">
                Upload
                <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={(e) => pickAvatar(e.target.files?.[0])} />
              </label>
              {draft.avatarUrl && (
                <button type="button" onClick={() => change({ avatarUrl: undefined })} className="h-7 px-2.5 rounded-lg text-[11.5px] text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer">
                  Remove
                </button>
              )}
            </div>
            <p className="text-[11px] text-theme-text-muted">Shown next to this assistant&apos;s replies. Use a square JPEG, PNG, GIF or WebP image.</p>
          </div>
        </div>

        <FormField label="Name" error={!draft.name.trim() ? "The name is required" : ""}>
          <Input value={draft.name} onChange={(e) => change({ name: e.target.value })} placeholder="Enter assistant name" className="h-8 w-full" />
        </FormField>
        <FormField label="Description" error={!draft.description.trim() ? "The description is required" : ""}>
          <Input value={draft.description} onChange={(e) => change({ description: e.target.value })} placeholder="Enter assistant description" className="h-8 w-full" />
        </FormField>
        <FormField label="Product Name" error={!draft.productName.trim() ? "The product name is required" : ""}>
          <Input value={draft.productName} onChange={(e) => change({ productName: e.target.value })} placeholder="Enter product name" className="h-8 w-full" />
        </FormField>
      </SettingsSection>

      <SettingsSection title="Instructions">
        <textarea rows={6} value={draft.instructions} onChange={(e) => change({ instructions: e.target.value })} placeholder="Enter instructions for the assistant" className={textareaClass} aria-label="Instructions" />
      </SettingsSection>

      <SettingsSection title="Features">
        <ul className="space-y-2.5">
          {FEATURES.map((feature) => (
            <li key={feature.key} className="flex items-center gap-3">
              <Switch
                checked={draft.features[feature.key]}
                onCheckedChange={(on) => change({ features: { ...draft.features, [feature.key]: on } })}
                label={feature.label}
              />
              <span className="text-[12.5px] text-theme-text-primary">{feature.label}</span>
            </li>
          ))}
        </ul>
      </SettingsSection>

      <SaveBar onSave={save} saved={saved} disabled={!isValid} />
    </div>
  );
}
