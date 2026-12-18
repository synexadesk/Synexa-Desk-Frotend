"use client";

import { Dialog } from "@/components/ui/dialog";
import { useProfile } from "../hooks/useProfile";

const Key = ({ children }: { children: React.ReactNode }) => (
  <kbd className="px-1.5 py-0.5 rounded border border-theme-border-rim bg-theme-cardalt font-mono text-[11px] text-theme-text-primary">{children}</kbd>
);

// List of keyboard shortcuts that work in OmniDesk (open it with "?")
export function KeyboardShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { sendHotkey } = useProfile().profile;

  const shortcuts: { keys: string[]; action: string }[] = [
    { keys: ["?"], action: "Open this list of shortcuts" },
    { keys: sendHotkey === "enter" ? ["Enter"] : ["Cmd/Ctrl", "Enter"], action: "Send the reply / submit the ticket (change in Profile settings → Preferences)" },
    { keys: ["Shift", "Enter"], action: "New line in the reply box" },
    { keys: ["/"], action: "Insert a canned response in the ticket reply box" },
    { keys: ["@"], action: "Insert a tool in a Captain scenario" },
    { keys: ["Enter"], action: "Add an item in fields like tags, guardrails and search" },
    { keys: ["Esc"], action: "Close a popup or menu" },
  ];

  return (
    <Dialog open={open} onClose={onClose} title="Keyboard shortcuts" size="lg">
      <ul className="divide-y divide-theme-border-subtle">
        {shortcuts.map((s) => (
          <li key={s.action} className="flex items-center gap-3 py-2 text-[12.5px]">
            <span className="flex-1 text-theme-text-secondary">{s.action}</span>
            <span className="flex items-center gap-1">
              {s.keys.map((k, i) => (
                <span key={k} className="flex items-center gap-1">
                  {i > 0 && <span className="text-theme-text-dim">+</span>}
                  <Key>{k}</Key>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
