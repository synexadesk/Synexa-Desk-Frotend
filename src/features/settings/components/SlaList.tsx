"use client";

import { useState } from "react";
import type { SlaPolicy } from "@/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useSlaPolicies, useSlaPolicyActions } from "../hooks/useSlaPolicies";
import { SlaDialog } from "./SlaDialog";
import { EmptyList } from "./EmptyList";

// 90 → "1h 30m", 1440 → "1d"
export function formatMinutes(m: number) {
  if (m < 60) return `${m}m`;
  if (m < 1440) return m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`;
  return m % 1440 ? `${Math.floor(m / 1440)}d ${Math.round((m % 1440) / 60)}h` : `${m / 1440}d`;
}

// SLA: how fast tickets must get a first reply, a next reply, and be resolved
export function SlaList() {
  const { policies: slaPolicies, isLoading } = useSlaPolicies(); // from the backend
  const { removePolicy } = useSlaPolicyActions();
  const [editing, setEditing] = useState<SlaPolicy | "new" | null>(null);
  const [toDelete, setToDelete] = useState<SlaPolicy | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button icon="add" onClick={() => setEditing("new")}>
          Add SLA policy
        </Button>
      </div>

      {isLoading ? (
        <p className="text-[12.5px] text-theme-text-muted">Loading…</p>
      ) : slaPolicies.length === 0 ? (
        <EmptyList icon="timer" title="No SLA policies yet" text="SLA policies set how fast your team must reply to and resolve tickets." />
      ) : (
        <ul className="space-y-2">
          {slaPolicies.map((p) => (
            <li key={p.id} className="flex items-center gap-4 p-3 rounded-xl bg-theme-card border border-theme-border-rim">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-theme-text-primary">{p.name}</p>
                <p className="text-[11.5px] text-theme-text-muted">
                  {p.description || "No description"} · {p.businessHoursOnly ? "Business hours only" : "24/7"}
                </p>
              </div>
              {[
                ["First response", p.firstResponseMinutes],
                ["Next response", p.nextResponseMinutes],
                ["Resolution", p.resolutionMinutes],
              ].map(([label, mins]) => (
                <div key={label as string} className="text-center">
                  <p className="text-[10.5px] text-theme-text-muted">{label}</p>
                  <p className="text-[13px] font-semibold text-theme-text-primary tabular-nums">{mins ? formatMinutes(mins as number) : "—"}</p>
                </div>
              ))}
              <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setEditing(p)} />
              <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={() => setToDelete(p)} />
            </li>
          ))}
        </ul>
      )}

      {editing && <SlaDialog key={editing === "new" ? "new" : editing.id} policy={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title={`Delete SLA policy "${toDelete?.name}"?`}
        description="Tickets will stop being measured against it."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) removePolicy(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
