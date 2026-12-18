"use client";

import { useState } from "react";
import { useCaptainAssistants } from "../hooks/useCaptain";
import { AssistantAvatar } from "./AssistantAvatar";
import { CreateAssistantDialog } from "./CreateAssistantDialog";

// Assistant name + chevron in the header. Click to switch assistants or create a new one.
export function AssistantSwitcher() {
  const { assistants, currentAssistant: current, selectAssistant } = useCaptainAssistants();
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="Switch between assistants"
        className="h-8 px-1.5 flex items-center gap-2 rounded-lg hover:bg-theme-subtle cursor-pointer"
      >
        {current && <AssistantAvatar assistant={current} />}
        <span className="text-[13px] font-semibold text-theme-text-primary max-w-[200px] truncate">{current?.name ?? "Assistants"}</span>
        <span className="material-symbols-outlined text-[16px] text-theme-text-muted">unfold_more</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 top-[calc(100%+4px)] z-50 w-72 p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl">
            <p className="px-2 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Assistants</p>

            {assistants.length === 0 && <p className="px-2 py-2 text-[11.5px] text-theme-text-muted">No assistants found, please create one to get started</p>}

            {assistants.map((assistant) => (
              <button
                key={assistant.id}
                type="button"
                onClick={() => {
                  selectAssistant(assistant.id);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-theme-subtle cursor-pointer"
              >
                <AssistantAvatar assistant={assistant} />
                <span className="flex-1 min-w-0">
                  <span className="block text-[12.5px] font-medium text-theme-text-primary truncate">{assistant.name}</span>
                  <span className="block text-[11px] text-theme-text-muted truncate">{assistant.description}</span>
                </span>
                {assistant.id === current?.id && <span className="material-symbols-outlined text-[16px] text-emerald-500">check</span>}
              </button>
            ))}

            <div className="border-t border-theme-border-subtle mt-1 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsCreating(true);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] font-medium text-theme-text-primary hover:bg-theme-subtle cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                Create Assistant
              </button>
            </div>
          </div>
        </>
      )}

      <CreateAssistantDialog open={isCreating} onClose={() => setIsCreating(false)} />
    </div>
  );
}
