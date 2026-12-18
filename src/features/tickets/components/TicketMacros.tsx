"use client";

import { useState } from "react";
import Link from "next/link";
import type { Macro } from "@/types/settings";
import { useMacroActions, useMacros } from "@/features/settings/hooks/useMacros";
import { useSelectedTicket } from "../hooks/useSelectedTicket";
import { MacroAddressDialog } from "./MacroAddressDialog";

// Right panel: run a macro (Settings → Macros) on the open ticket with one click
export function TicketMacros() {
  const { ticket } = useSelectedTicket();
  const { macros } = useMacros();
  const { runMacro, runningMacroId } = useMacroActions();
  const [askingAddress, setAskingAddress] = useState<Macro | null>(null); // a macro that needs the new address before it runs
  if (!ticket) return null;

  const run = (macro: Macro) => {
    if (runningMacroId) return; // one at a time: a second click must not run it twice
    if (macro.actions.some((a) => a.type === "shopify_edit_last_order_address")) setAskingAddress(macro);
    else runMacro(macro, ticket.id);
  };

  return (
    <section className="bg-theme-card border border-theme-border-rim rounded-xl p-3 space-y-2">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Macros</h3>
      {macros.length === 0 ? (
        <p className="text-[11px] text-theme-text-muted">
          None yet.{" "}
          <Link href="/settings/macros" className="text-sky-600 dark:text-sky-400 hover:underline">
            Add one
          </Link>
        </p>
      ) : (
        <ul className="space-y-1">
          {macros.map((macro) => (
            <li key={macro.id} className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] text-theme-text-primary truncate" title={macro.name}>
                {macro.name}
              </span>
              <button
                type="button"
                onClick={() => run(macro)}
                disabled={!!runningMacroId}
                className="flex items-center gap-0.5 px-2 h-6 rounded-md text-[11px] font-semibold text-theme-text-secondary hover:bg-theme-subtle cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                aria-label={`Run ${macro.name}`}
              >
                <span className={`material-symbols-outlined text-[14px] ${runningMacroId === macro.id ? "animate-spin" : ""}`}>
                  {runningMacroId === macro.id ? "progress_activity" : "play_arrow"}
                </span>
                {runningMacroId === macro.id ? "Running…" : "Run"}
              </button>
            </li>
          ))}
        </ul>
      )}
      {askingAddress && <MacroAddressDialog macroName={askingAddress.name} onRun={(address) => runMacro(askingAddress, ticket.id, address)} onClose={() => setAskingAddress(null)} />}
    </section>
  );
}
