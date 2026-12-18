"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useInboxStore } from "@/stores/inbox-store";
import { useSettingsStore } from "@/features/settings/hooks/useSettingsStore";
import { useContactStore } from "@/features/contacts/hooks/useContactStore";
import { templateVariables } from "@/features/settings/components/TemplateDialog";
import { useCampaignStore, type Campaign, type CampaignType } from "../hooks/useCampaignStore";

const CHANNEL: Record<CampaignType, "web" | "sms" | "whatsapp"> = { live_chat: "web", sms: "sms", whatsapp: "whatsapp" };
const textarea = "w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y";
const toLocalInput = (iso?: string) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

// Create or edit a campaign. Live chat = message on website pages. SMS / WhatsApp = one-off send to an audience.
export function CampaignDialog({ type, campaign, onClose }: { type: CampaignType; campaign?: Campaign; onClose: () => void }) {
  const save = useCampaignStore((s) => s.save);
  const inboxes = useInboxStore((s) => s.inboxes).filter((i) => i.channel === CHANNEL[type]);
  const { agents, labels, templates } = useSettingsStore();
  const contacts = useContactStore((s) => s.contacts);
  const approved = templates.filter((t) => t.status === "approved");

  const [c, setC] = useState<Omit<Campaign, "id">>(
    campaign ?? {
      type,
      title: "",
      inboxId: inboxes[0]?.id ?? "",
      message: "",
      senderId: agents[0]?.id,
      pageContains: "",
      delaySeconds: 10,
      businessHoursOnly: false,
      enabled: true,
      audienceLabels: [],
      scheduledAt: undefined,
      templateId: approved[0]?.id,
      variables: [],
    }
  );
  const [showErrors, setShowErrors] = useState(false);
  const change = (changes: Partial<Campaign>) => setC({ ...c, ...changes });

  const template = templates.find((t) => t.id === c.templateId);
  const vars = template ? templateVariables(template.body) : [];
  const audience = contacts.filter((x) => !x.blocked && (type === "sms" || type === "whatsapp" ? !!x.phone : true) && (c.audienceLabels ?? []).some((l) => x.labels.includes(l))).length;

  const errors = {
    title: !c.title.trim() ? "Title is required" : "",
    inbox: !c.inboxId ? `Add a ${type === "live_chat" ? "website" : type === "sms" ? "SMS" : "WhatsApp"} inbox first (Settings → Inboxes)` : "",
    message: type !== "whatsapp" && !c.message.trim() ? "Message is required" : "",
    audience: type !== "live_chat" && (c.audienceLabels ?? []).length === 0 ? "Pick at least one label" : "",
    schedule: type !== "live_chat" && !c.scheduledAt ? "Pick a date and time" : "",
    template: type === "whatsapp" && !template ? "Get a template approved first (Settings → Templates)" : type === "whatsapp" && vars.some((_, i) => !c.variables?.[i]?.trim()) ? "Fill in every variable" : "",
  };

  const submit = () => {
    if (Object.values(errors).some(Boolean)) return setShowErrors(true);
    save({ ...c, id: campaign?.id, title: c.title.trim(), message: c.message.trim() });
    onClose();
  };
  const err = (k: keyof typeof errors) => (showErrors ? errors[k] : "");

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={`${campaign ? "Edit" : "New"} ${type === "live_chat" ? "live chat" : type === "sms" ? "SMS" : "WhatsApp"} campaign`}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{campaign ? "Update" : type === "live_chat" ? "Create" : "Schedule"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Title" error={err("title")}>
            <Input value={c.title} onChange={(e) => change({ title: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Inbox" error={err("inbox")}>
            <Select value={c.inboxId} onChange={(e) => change({ inboxId: e.target.value })} className="h-8 w-full">
              {inboxes.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        {type === "whatsapp" ? (
          <>
            <FormField label="Approved template" error={err("template")}>
              <Select value={c.templateId ?? ""} onChange={(e) => change({ templateId: e.target.value, variables: [] })} className="h-8 w-full">
                {approved.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormField>
            {template && <p className="p-2.5 rounded-lg bg-theme-cardalt text-[12px] text-theme-text-secondary">{template.body}</p>}
            {vars.map((n, i) => (
              <FormField key={n} label={`Value for {{${n}}}`}>
                <Input value={c.variables?.[i] ?? ""} onChange={(e) => change({ variables: Object.assign([...(c.variables ?? [])], { [i]: e.target.value }) })} className="h-8 w-full" />
              </FormField>
            ))}
          </>
        ) : (
          <FormField label="Message" error={err("message")}>
            <textarea rows={3} value={c.message} onChange={(e) => change({ message: e.target.value })} className={textarea} />
          </FormField>
        )}

        {type === "live_chat" ? (
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Sender">
              <Select value={c.senderId} onChange={(e) => change({ senderId: e.target.value })} className="h-8 w-full">
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Page address contains" help="Empty = every page">
              <Input value={c.pageContains} onChange={(e) => change({ pageContains: e.target.value })} placeholder="/products" className="h-8 w-full font-mono" />
            </FormField>
            <FormField label="Show after (seconds on the page)">
              <Input value={String(c.delaySeconds ?? 0)} onChange={(e) => change({ delaySeconds: Number(e.target.value.replace(/\D/g, "") || 0) })} inputMode="numeric" className="h-8 w-full" />
            </FormField>
            <label className="flex items-center gap-2 mt-5 cursor-pointer">
              <Switch checked={!!c.businessHoursOnly} onCheckedChange={(on) => change({ businessHoursOnly: on })} label="Only during business hours" />
              <span className="text-[12.5px] text-theme-text-primary">Only during business hours</span>
            </label>
          </div>
        ) : (
          <>
            <FormField label="Audience: contacts with any of these labels" error={err("audience")}>
              <div className="flex flex-wrap gap-1.5">
                {labels.map((l) => {
                  const on = (c.audienceLabels ?? []).includes(l.title);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => change({ audienceLabels: on ? c.audienceLabels!.filter((x) => x !== l.title) : [...(c.audienceLabels ?? []), l.title] })}
                      className={`h-6 px-2 rounded-full border text-[11.5px] cursor-pointer ${on ? "bg-theme-selected border-theme-border-rim font-semibold text-theme-text-primary" : "border-dashed border-theme-border-rim text-theme-text-muted"}`}
                    >
                      {l.title}
                    </button>
                  );
                })}
              </div>
            </FormField>
            <p className="text-[11.5px] text-theme-text-muted">{audience} contact{audience === 1 ? "" : "s"} with a phone number will get it.</p>
            <FormField label="Send at" error={err("schedule")}>
              <Input type="datetime-local" value={toLocalInput(c.scheduledAt)} onChange={(e) => change({ scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })} className="h-8 w-56" />
            </FormField>
          </>
        )}
      </div>
    </Dialog>
  );
}
