"use client";

import { useState } from "react";
import type { MessageTemplate } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { TEMPLATE_LANGUAGES, useTemplateActions, useTemplates } from "../hooks/useTemplates";
import { useInboxes } from "../hooks/useInboxes";

// Numbers used in a template body: "Hi {{1}}, order {{2}}" → [1, 2]
export const templateVariables = (body: string) => [...new Set([...body.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);

// New WhatsApp template. It goes to Meta for approval (pending) before it can be used.
export function TemplateDialog({ onClose }: { onClose: () => void }) {
  const { templates } = useTemplates();
  const { createTemplate, isCreating } = useTemplateActions();
  const whatsappInboxes = useInboxes().inboxes.filter((i) => i.channel === "whatsapp" && i.connectionStatus === "connected");
  const [saveError, setSaveError] = useState("");
  const [name, setName] = useState("");
  // Nothing picked yet = the first WhatsApp inbox (the list may still be loading when the dialog opens)
  const [pickedInboxId, setInboxId] = useState("");
  const inboxId = pickedInboxId || whatsappInboxes[0]?.id || "";
  const [category, setCategory] = useState<MessageTemplate["category"]>("utility");
  const [language, setLanguage] = useState("English");
  const [body, setBody] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const vars = templateVariables(body);
  const errors = {
    name: !/^[a-z0-9_]+$/.test(name) ? "Use lowercase letters, numbers and _ only" : templates.some((t) => t.name === name) ? "A template with this name exists" : "",
    inbox: !inboxId ? "Connect a WhatsApp inbox first (with its Business Account ID)" : "",
    body: !body.trim() ? "Message is required" : vars.some((n, i) => n !== i + 1) ? "Variables must be numbered {{1}}, {{2}}, {{3}}… in order" : "",
  };

  // Sent to Meta for review: "pending" until they answer ("Check status with Meta")
  const save = async () => {
    if (errors.name || errors.inbox || errors.body || isCreating) return setShowErrors(true);
    try {
      await createTemplate({ name, inboxId, category, language, body: body.trim() });
      onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not send it to Meta");
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="New WhatsApp template"
      description="Templates start or reopen chats after 24 hours. Meta reviews each one before you can use it."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isCreating}>
            {isCreating ? "Sending to Meta…" : "Submit for approval"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Name" error={showErrors ? errors.name : ""}>
            <Input value={name} onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s+/g, "_"))} placeholder="order_shipped" className="h-8 w-full font-mono" />
          </FormField>
          <FormField label="WhatsApp inbox" error={showErrors ? errors.inbox : ""}>
            <Select value={inboxId} onChange={(e) => setInboxId(e.target.value)} className="h-8 w-full">
              {whatsappInboxes.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Category" help="Marketing = offers. Utility = order updates. Authentication = login codes.">
            <Select value={category} onChange={(e) => setCategory(e.target.value as MessageTemplate["category"])} className="h-8 w-full">
              <option value="utility">Utility</option>
              <option value="marketing">Marketing</option>
              <option value="authentication">Authentication</option>
            </Select>
          </FormField>
          <FormField label="Language">
            <Select value={language} onChange={(e) => setLanguage(e.target.value)} className="h-8 w-full">
              {TEMPLATE_LANGUAGES.map((l) => (
                <option key={l.code}>{l.name}</option>
              ))}
            </Select>
          </FormField>
        </div>
        <FormField label="Message" help="Use {{1}}, {{2}}… where the customer's details go." error={showErrors ? errors.body : ""}>
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Hi {{1}}, your order {{2}} has shipped!"
            className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
          />
        </FormField>
        {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
        {vars.length > 0 && <p className="text-[11.5px] text-theme-text-muted">Variables: {vars.map((n) => `{{${n}}}`).join(", ")}</p>}
      </div>
    </Dialog>
  );
}
