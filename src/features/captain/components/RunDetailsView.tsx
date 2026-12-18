"use client";

import { useState } from "react";
import type { RunDetails } from "../lib/playground";

// "Run details · 812ms" under each Playground reply: who handled it, tool calls, handoffs
export function RunDetailsView({ run }: { run: RunDetails }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="text-[11px] text-theme-text-muted">
      <button type="button" onClick={() => setOpen(!open)} className="flex items-center gap-0.5 hover:text-theme-text-primary cursor-pointer">
        <span className="material-symbols-outlined text-[14px]">{open ? "expand_less" : "expand_more"}</span>
        Run details · {run.durationMs}ms
      </button>
      {open && (
        <div className="mt-1 p-2 rounded-lg bg-theme-cardalt border border-theme-border-subtle space-y-0.5">
          <p>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold">Completed</span> Handled by: {run.handledBy}
          </p>
          <p>
            {run.scenarios === 0 ? "No scenarios" : run.scenarios === 1 ? "One scenario" : `${run.scenarios} scenarios`} · {run.rules} rules
          </p>
          {run.knowledgeAttached && <p>Temporary knowledge was attached to this run.</p>}
          {run.events.length === 0 ? (
            <p>No tool calls or scenario handoffs were recorded.</p>
          ) : (
            <ul className="list-disc pl-4">
              {run.events.map((event, i) => (
                <li key={i}>{event}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
