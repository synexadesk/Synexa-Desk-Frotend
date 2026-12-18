"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export interface SetupItem {
  id: string;
  label: string;
  note?: string; // e.g. "Disabled"
  included: boolean;
  temporary: boolean;
}

interface SetupItemListProps {
  savedTitle: string; // "Existing guardrails (3)"
  createTitle: string; // "Add a temporary guardrail"
  createHint: string;
  placeholder: string;
  addPermanentlyLabel: string; // "Add guardrail permanently"
  emptyText: string;
  items: SetupItem[];
  onToggle: (id: string) => void;
  onAddTemporary: (text: string) => void;
  onRemoveTemporary: (id: string) => void;
  onSavePermanently: (id: string) => void;
}

// One tab of the Playground "Test setup": saved items (include/exclude) + temporary items for this test only
export function SetupItemList(props: SetupItemListProps) {
  const [text, setText] = useState("");
  const saved = props.items.filter((i) => !i.temporary);
  const temporary = props.items.filter((i) => i.temporary);

  const add = () => {
    if (!text.trim()) return;
    props.onAddTemporary(text.trim());
    setText("");
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-[12px] font-semibold text-theme-text-primary">{props.createTitle}</p>
        <p className="text-[11px] text-theme-text-muted">{props.createHint}</p>
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder={props.placeholder}
            aria-label={props.placeholder}
            className="flex-1 h-8 px-2.5 rounded-lg bg-theme-card text-[12px] text-theme-text-primary placeholder:text-theme-text-dim border border-theme-border-rim focus:outline-none"
          />
          <Button size="sm" onClick={add} disabled={!text.trim()}>
            Add to test (↵)
          </Button>
        </div>
        {temporary.map((item) => (
          <div key={item.id} className="p-2 rounded-lg border border-dashed border-amber-500/40 bg-amber-500/5 space-y-1.5">
            <div className="flex items-start gap-2">
              <input type="checkbox" checked={item.included} onChange={() => props.onToggle(item.id)} aria-label="Include in this test" className="mt-0.5" />
              <span className="flex-1 text-[12px] text-theme-text-primary">{item.label}</span>
              <span className="text-[9.5px] font-bold uppercase text-amber-600 dark:text-amber-400">Temporary</span>
            </div>
            <div className="flex gap-2 pl-5">
              <button type="button" onClick={() => props.onSavePermanently(item.id)} className="text-[11px] font-semibold text-theme-text-primary underline cursor-pointer">
                {props.addPermanentlyLabel}
              </button>
              <button type="button" onClick={() => props.onRemoveTemporary(item.id)} className="text-[11px] text-rose-600 dark:text-rose-400 underline cursor-pointer">
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <p className="text-[12px] font-semibold text-theme-text-primary">{props.savedTitle}</p>
        {saved.length === 0 && <p className="text-[11.5px] text-theme-text-dim">{props.emptyText}</p>}
        {saved.map((item) => (
          <label key={item.id} className="flex items-start gap-2 p-2 rounded-lg bg-theme-card border border-theme-border-rim cursor-pointer">
            <input type="checkbox" checked={item.included} onChange={() => props.onToggle(item.id)} aria-label="Include in this test" className="mt-0.5" />
            <span className="flex-1 text-[12px] text-theme-text-primary">{item.label}</span>
            {item.note && <span className="text-[10px] text-theme-text-muted">{item.note}</span>}
          </label>
        ))}
      </div>
    </div>
  );
}
