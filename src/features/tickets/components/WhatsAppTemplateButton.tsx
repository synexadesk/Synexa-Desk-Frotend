"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useTemplateActions, useTemplates } from "@/features/settings/hooks/useTemplates";

// The numbers used in a template: "Hi {{1}}, order {{2}}" → [1, 2]
const variablesOf = (body: string) => [...new Set([...body.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);

// WhatsApp tickets: send an approved template (the only thing WhatsApp allows 24 hours after the customer's last message)
export function WhatsAppTemplateButton({ ticketId, inboxId }: { ticketId: string; inboxId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1 px-2 h-7 rounded-lg text-[11.5px] font-semibold text-theme-text-muted hover:bg-theme-subtle cursor-pointer"
        title="Send an approved WhatsApp template"
      >
        <span className="material-symbols-outlined text-[15px]">description</span>
        Template
      </button>
      {isOpen && <TemplateSendDialog ticketId={ticketId} inboxId={inboxId} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function TemplateSendDialog({ ticketId, inboxId, onClose }: { ticketId: string; inboxId: string; onClose: () => void }) {
  const approved = useTemplates(inboxId).templates.filter((t) => t.status === "approved");
  const { sendTemplate, isSending } = useTemplateActions();
  const [templateId, setTemplateId] = useState("");
  const [values, setValues] = useState<Record<number, string>>({});
  const [error, setError] = useState("");

  const template = approved.find((t) => t.id === templateId) ?? approved[0];
  const numbers = template ? variablesOf(template.body) : [];
  const preview = template?.body.replace(/\{\{(\d+)\}\}/g, (all, n) => values[Number(n)] || all) ?? "";
  const missing = numbers.some((n) => !values[n]?.trim());

  const send = async () => {
    if (!template || missing) return setError("Fill in every value");
    try {
      await sendTemplate({ ticketId, templateId: template.id, params: numbers.map((n) => values[n].trim()) });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send");
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Send a WhatsApp template"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={send} disabled={!template || isSending}>
            {isSending ? "Sending…" : "Send"}
          </Button>
        </div>
      }
    >
      {approved.length === 0 ? (
        <p className="text-[12.5px] text-theme-text-muted">No approved templates for this inbox yet. Add one in Settings → Templates and wait for Meta to approve it.</p>
      ) : (
        <div className="space-y-3">
          <FormField label="Template">
            <Select value={template?.id} onChange={(e) => setTemplateId(e.target.value)} className="h-8 w-full">
              {approved.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.language})
                </option>
              ))}
            </Select>
          </FormField>
          {numbers.map((n) => (
            <FormField key={n} label={`Value for {{${n}}}`}>
              <Input value={values[n] ?? ""} onChange={(e) => setValues({ ...values, [n]: e.target.value })} className="h-8 w-full" />
            </FormField>
          ))}
          <div className="p-2.5 rounded-lg bg-theme-subtle text-[12.5px] text-theme-text-primary whitespace-pre-wrap" aria-label="Preview">
            {preview}
          </div>
          {error && <p className="text-[11px] text-rose-500">{error}</p>}
        </div>
      )}
    </Dialog>
  );
}
