"use client";

import { useState } from "react";
import type { DashboardApp } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useDashboardApps, useIntegrationActions } from "../hooks/useIntegrations";
import { SettingsCard } from "./SettingsCard";

// Dashboard apps: your own web page, opened from the ticket screen (right column → Apps)
export function DashboardAppSection() {
  const { apps, isLoading } = useDashboardApps();
  const { deleteApp } = useIntegrationActions();
  const [editing, setEditing] = useState<DashboardApp | "new" | null>(null);

  return (
    <SettingsCard
      title="Dashboard apps"
      description="Show your own tool (e.g. an order viewer) next to the ticket. Your page gets the ticket and customer with postMessage({ event: 'appContext', data })."
    >
      <ul className="divide-y divide-theme-border-subtle">
        {apps.map((app) => (
          <li key={app.id} className="flex items-center gap-3 py-2">
            <span className="material-symbols-outlined text-[18px] text-theme-text-muted">dashboard_customize</span>
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-semibold text-theme-text-primary">{app.name}</p>
              <p className="text-[11px] font-mono text-theme-text-muted truncate">{app.url}</p>
            </div>
            <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(app)} />
            <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => deleteApp(app.id)} />
          </li>
        ))}
        {!isLoading && apps.length === 0 && <li className="py-3 text-[12px] text-theme-text-dim">No dashboard apps yet.</li>}
      </ul>
      <Button size="sm" variant="secondary" icon="add" onClick={() => setEditing("new")}>
        Add dashboard app
      </Button>
      {editing && <AppDialog key={editing === "new" ? "new" : editing.id} app={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </SettingsCard>
  );
}

function AppDialog({ app, onClose }: { app?: DashboardApp; onClose: () => void }) {
  const { saveApp, isSaving } = useIntegrationActions();
  const [name, setName] = useState(app?.name ?? "");
  const [url, setUrl] = useState(app?.url ?? "");
  const [showErrors, setShowErrors] = useState(false);

  const errors = { name: !name.trim() ? "Name is required" : "", url: !/^https:\/\/\S+\.\S+/.test(url.trim()) ? "Enter a valid https:// URL" : "" };

  const save = async () => {
    if (errors.name || errors.url) return setShowErrors(true);
    if (await saveApp({ id: app?.id, name: name.trim(), url: url.trim() })) onClose();
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={app ? "Edit dashboard app" : "Add dashboard app"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {app ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="App name" error={showErrors ? errors.name : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Order viewer" className="h-8 w-full" />
        </FormField>
        <FormField label="App URL" error={showErrors ? errors.url : ""}>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://apps.yourstore.pk/orders" className="h-8 w-full font-mono" />
        </FormField>
      </div>
    </Dialog>
  );
}
