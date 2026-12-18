"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { SettingsCard } from "@/features/settings/components/SettingsCard";
import { SaveRow } from "@/features/settings/components/SaveRow";
import { useCurrentPortal, useHelpCenterStore, type Portal } from "../hooks/useHelpCenterStore";

// Help Center → Settings: the portal's name, address, look, and whether the chat widget shows on it
export function PortalSettingsForm() {
  const portal = useCurrentPortal();
  return <Form key={portal.id} portal={portal} />;
}

function Form({ portal }: { portal: Portal }) {
  const updatePortal = useHelpCenterStore((s) => s.updatePortal);
  const [draft, setDraft] = useState(portal);
  const [saved, setSaved] = useState(false);
  const change = (changes: Partial<Portal>) => {
    setDraft({ ...draft, ...changes });
    setSaved(false);
  };

  const errors = {
    name: !draft.name.trim() ? "Name is required" : "",
    slug: !/^[a-z0-9-]+$/.test(draft.slug) ? "Lowercase letters, numbers and - only" : "",
    domain: draft.customDomain && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(draft.customDomain) ? "Only the domain, e.g. help.yourstore.com" : "",
  };

  return (
    <div className="space-y-4">
      <SettingsCard title="Portal">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Name" error={errors.name}>
            <Input value={draft.name} onChange={(e) => change({ name: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Page title" help="Shown in the browser tab">
            <Input value={draft.pageTitle} onChange={(e) => change({ pageTitle: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Address (slug)" error={errors.slug} help={`omnidesk.app/hc/${draft.slug || "…"}`}>
            <Input value={draft.slug} onChange={(e) => change({ slug: e.target.value.toLowerCase() })} className="h-8 w-full font-mono" />
          </FormField>
          <FormField label="Custom domain" error={errors.domain} help="Point a CNAME record for this domain to omnidesk.app">
            <Input value={draft.customDomain} onChange={(e) => change({ customDomain: e.target.value.trim() })} placeholder="help.yourstore.com" className="h-8 w-full font-mono" />
          </FormField>
          <FormField label="Header text">
            <Input value={draft.headerText} onChange={(e) => change({ headerText: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Brand color">
            <span className="flex items-center gap-2">
              <input type="color" value={draft.color} onChange={(e) => change({ color: e.target.value })} aria-label="Brand color" className="w-9 h-8 cursor-pointer bg-transparent" />
              <span className="font-mono text-[12px] text-theme-text-muted">{draft.color}</span>
            </span>
          </FormField>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <Switch checked={draft.showChatWidget} onCheckedChange={(on) => change({ showChatWidget: on })} label="Show the chat widget on the Help Center" />
          <span className="text-[12.5px] text-theme-text-primary">Show the chat widget on the Help Center</span>
        </label>
        <SaveRow
          saved={saved}
          disabled={!!(errors.name || errors.slug || errors.domain)}
          onSave={() => {
            updatePortal({ ...draft, name: draft.name.trim() });
            setSaved(true);
          }}
        />
      </SettingsCard>

      {/* What the top of the public portal looks like */}
      <div className="rounded-xl overflow-hidden border border-theme-border-rim" aria-label="Portal preview">
        <div className="p-6 text-white" style={{ background: draft.color }}>
          <p className="text-[12px] opacity-80">{draft.name}</p>
          <p className="text-[20px] font-bold">{draft.headerText || "…"}</p>
          <div className="mt-3 h-9 rounded-lg bg-white/90 text-zinc-500 text-[12.5px] flex items-center px-3">Search for answers…</div>
        </div>
      </div>
    </div>
  );
}
