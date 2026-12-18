"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SetupItemList, SetupItem } from "./SetupItemList";

type Tab = "scenarios" | "guidelines" | "guardrails" | "knowledge";
type Kind = Exclude<Tab, "knowledge">;

export interface TestSetupPanelProps {
  items: Record<Kind, SetupItem[]>;
  knowledge: string;
  documentCount: number;
  faqCount: number;
  onToggle: (kind: Kind, id: string) => void;
  onAddTemporary: (kind: Kind, text: string) => void;
  onRemoveTemporary: (kind: Kind, id: string) => void;
  onSavePermanently: (kind: Kind, id: string) => void;
  onKnowledgeChange: (text: string) => void;
  onSaveKnowledge: () => void;
  onReset: () => void;
  onClose: () => void;
}

const TEXT: Record<Kind, { tab: string; saved: string; create: string; hint: string; placeholder: string; addPermanently: string; empty: string }> = {
  scenarios: {
    tab: "Scenarios",
    saved: "Existing scenarios",
    create: "Add a temporary scenario",
    hint: "Try a new behavior without changing the assistant configuration.",
    placeholder: "Type a temporary scenario...",
    addPermanently: "Add scenario permanently",
    empty: "This assistant has no saved scenarios.",
  },
  guidelines: {
    tab: "Guidelines",
    saved: "Existing guidelines",
    create: "Add a temporary guideline",
    hint: "Test a response preference before adding it to the assistant.",
    placeholder: "Type a temporary guideline...",
    addPermanently: "Add guideline permanently",
    empty: "This assistant has no saved response guidelines.",
  },
  guardrails: {
    tab: "Guardrails",
    saved: "Existing guardrails",
    create: "Add a temporary guardrail",
    hint: "Test a safety boundary before adding it to the assistant.",
    placeholder: "Type a temporary guardrail...",
    addPermanently: "Add guardrail permanently",
    empty: "This assistant has no saved guardrails.",
  },
};

// Right side of the Playground: what is included in this test run
export function TestSetupPanel(props: TestSetupPanelProps) {
  const [tab, setTab] = useState<Tab>("scenarios");

  return (
    <aside className="w-[360px] flex-shrink-0 flex flex-col border-l border-theme-border-subtle bg-theme-panel" aria-label="Test setup">
      <div className="flex items-start gap-2 p-3 border-b border-theme-border-subtle">
        <div className="flex-1">
          <p className="text-[13px] font-semibold text-theme-text-primary">Test setup</p>
          <p className="text-[11px] text-theme-text-muted">Changes here apply only to this playground session unless you explicitly save an item.</p>
        </div>
        <button type="button" onClick={props.onReset} title="Reset test setup" className="w-7 h-7 rounded-lg text-theme-text-muted hover:bg-theme-subtle cursor-pointer">
          <span className="material-symbols-outlined text-[17px]">restart_alt</span>
        </button>
        <button type="button" onClick={props.onClose} title="Close test setup" className="w-7 h-7 rounded-lg text-theme-text-muted hover:bg-theme-subtle cursor-pointer">
          <span className="material-symbols-outlined text-[17px]">close</span>
        </button>
      </div>

      <div className="flex px-2 border-b border-theme-border-subtle">
        {(["scenarios", "guidelines", "guardrails", "knowledge"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-[11.5px] border-b-2 -mb-px cursor-pointer ${tab === t ? "border-zinc-900 dark:border-zinc-100 font-semibold text-theme-text-primary" : "border-transparent text-theme-text-muted"}`}
          >
            {t === "knowledge" ? "Knowledge" : TEXT[t].tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {tab === "knowledge" ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-[12px] font-semibold text-theme-text-primary">Knowledge available to Captain</p>
              <p className="text-[11px] text-theme-text-muted">Saved sources are summarized here and managed outside the playground.</p>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2 rounded-lg bg-theme-card border border-theme-border-rim">
                  <p className="text-[16px] font-semibold text-theme-text-primary">{props.documentCount}</p>
                  <p className="text-[11px] text-theme-text-muted">Documents</p>
                </div>
                <div className="p-2 rounded-lg bg-theme-card border border-theme-border-rim">
                  <p className="text-[16px] font-semibold text-theme-text-primary">{props.faqCount}</p>
                  <p className="text-[11px] text-theme-text-muted">FAQs</p>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-[12px] font-semibold text-theme-text-primary">Temporary knowledge</p>
              <textarea
                rows={6}
                value={props.knowledge}
                onChange={(e) => props.onKnowledgeChange(e.target.value)}
                placeholder="Paste or write new knowledge for this test"
                aria-label="Reference text"
                className="w-full p-2 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary focus:outline-none resize-y"
              />
              <p className="text-[11px] text-theme-text-muted">This text is attached only to playground requests unless you add it as a document.</p>
              <Button size="sm" variant="secondary" icon="note_add" disabled={!props.knowledge.trim()} onClick={props.onSaveKnowledge}>
                Add document permanently
              </Button>
            </div>
          </div>
        ) : (
          <SetupItemList
            key={tab}
            savedTitle={`${TEXT[tab].saved} (${props.items[tab].filter((i) => !i.temporary).length})`}
            createTitle={TEXT[tab].create}
            createHint={TEXT[tab].hint}
            placeholder={TEXT[tab].placeholder}
            addPermanentlyLabel={TEXT[tab].addPermanently}
            emptyText={TEXT[tab].empty}
            items={props.items[tab]}
            onToggle={(id) => props.onToggle(tab, id)}
            onAddTemporary={(text) => props.onAddTemporary(tab, text)}
            onRemoveTemporary={(id) => props.onRemoveTemporary(tab, id)}
            onSavePermanently={(id) => props.onSavePermanently(tab, id)}
          />
        )}
      </div>
    </aside>
  );
}
