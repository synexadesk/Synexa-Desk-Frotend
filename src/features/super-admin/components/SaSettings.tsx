"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useSaSaveSettings, useSaSettings, type SaSettingsPage } from "../hooks/useSuperAdmin";
import { SaCard, SaHeader, SaLoading } from "./SuperAdminShell";

const GROUP_ORDER = [null, "Product", "Channels", "Authentication", "Integrations"];

// Super Admin → Settings: the settings pages, grouped like Chatwoot (General · Product · Channels · Authentication · Integrations)
export function SaSettingsOverview() {
  const { data: pages, isLoading, error } = useSaSettings();

  return (
    <div>
      <SaHeader title="Settings" description="Settings for the whole installation. Secret keys are saved encrypted and never shown again." />
      <SaLoading isLoading={isLoading} error={error} />
      {pages && (
        <div className="px-6 pb-6 space-y-5">
          {GROUP_ORDER.map((group) => {
            const inGroup = pages.filter((p) => p.group === group);
            if (!inGroup.length) return null;
            return (
              <div key={group ?? "top"} className="space-y-2">
                {group && <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">{group}</h2>}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {inGroup.map((page) => {
                    const filled = page.fields.filter((f) => f.has_value).length;
                    return (
                      <Link key={page.id} href={`/super-admin/settings/${page.id}`} className="block p-4 rounded-xl bg-theme-card border border-theme-border-rim hover:border-zinc-400 dark:hover:border-zinc-500">
                        <p className="text-[13px] font-semibold text-theme-text-primary">{page.name}</p>
                        <p className="text-[12px] text-theme-text-muted">{page.description}</p>
                        <p className="mt-1.5 text-[11px] text-theme-text-dim">{filled} of {page.fields.length} set</p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// One settings page: its fields. Secrets: leave empty to keep the saved one.
export function SaSettingsForm({ pageId }: { pageId: string }) {
  const { data: pages, isLoading, error } = useSaSettings();
  const page = pages?.find((p) => p.id === pageId);
  if (!page) return <SaLoading isLoading={isLoading} error={error ?? (pages ? new Error("Unknown settings page") : undefined)} />;
  return <SettingsFormFor key={page.id} page={page} />;
}

function SettingsFormFor({ page }: { page: SaSettingsPage }) {
  const save = useSaSaveSettings();
  const initial = () => Object.fromEntries(page.fields.map((f) => [f.key, f.type === "secret" ? "" : f.value ?? (f.type === "boolean" ? false : "")]));
  const [values, setValues] = useState<Record<string, string | number | boolean>>(initial);

  // After saving, show what the server has (secret boxes go back to empty)
  useEffect(() => setValues(initial()), [page]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <SaHeader title={page.name} description={page.description} actions={<Link href="/super-admin/settings" className="text-[12px] underline text-theme-text-muted">All settings</Link>} />
      <div className="px-6 pb-6 max-w-2xl">
        <SaCard>
          {page.fields.map((field) =>
            field.type === "boolean" ? (
              <div key={field.key} className="flex items-center justify-between">
                <span className="text-[12.5px] text-theme-text-primary">{field.label}</span>
                <Switch checked={!!values[field.key]} onCheckedChange={(v) => setValues({ ...values, [field.key]: v })} label={field.label} />
              </div>
            ) : (
              <FormField key={field.key} label={field.label}>
                <Input
                  type={field.type === "secret" ? "password" : field.type === "number" ? "number" : "text"}
                  value={String(values[field.key] ?? "")}
                  onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                  placeholder={field.type === "secret" ? (field.has_value ? "•••••••• saved (leave empty to keep)" : "Not set") : field.key}
                  autoComplete="off"
                  className="h-8 w-full"
                />
              </FormField>
            )
          )}
          <Button icon="save" disabled={save.isPending} onClick={() => save.mutate({ page: page.id, values })}>
            {save.isPending ? "Saving…" : "Save"}
          </Button>
        </SaCard>
      </div>
    </div>
  );
}
