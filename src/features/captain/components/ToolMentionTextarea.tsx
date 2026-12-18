"use client";

import { useRef, useState } from "react";
import { useAvailableTools } from "../hooks/useAvailableTools";
import { toolLink } from "../lib/tools";

interface ToolMentionTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
}

// Textarea where typing "@" opens a list of tools. Picking one inserts [Tool Name](tool://id).
export function ToolMentionTextarea({ value, onChange, placeholder, ariaLabel }: ToolMentionTextareaProps) {
  const tools = useAvailableTools();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [mention, setMention] = useState<{ start: number; query: string } | null>(null);

  // After every change: is the cursor right after "@something"?
  const handleChange = (text: string, cursor: number) => {
    onChange(text);
    const match = text.slice(0, cursor).match(/@(\w*)$/);
    setMention(match ? { start: cursor - match[0].length, query: match[1].toLowerCase() } : null);
  };

  const matches = mention ? tools.filter((t) => `${t.title} ${t.id}`.toLowerCase().includes(mention.query)) : [];

  const pick = (title: string, id: string) => {
    if (!mention) return;
    const end = mention.start + 1 + mention.query.length;
    const link = toolLink(title, id) + " ";
    onChange(value.slice(0, mention.start) + link + value.slice(end));
    setMention(null);
    // put the cursor after the inserted tool
    requestAnimationFrame(() => {
      const pos = mention.start + link.length;
      ref.current?.focus();
      ref.current?.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="relative">
      <textarea
        ref={ref}
        rows={6}
        value={value}
        onChange={(e) => handleChange(e.target.value, e.target.selectionStart)}
        onKeyDown={(e) => e.key === "Escape" && setMention(null)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary leading-relaxed focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-y"
      />
      <p className="text-[11px] text-theme-text-muted">Type @ to add a tool.</p>

      {mention && matches.length > 0 && (
        <ul className="absolute left-2 right-2 bottom-8 z-50 max-h-56 overflow-y-auto p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl" role="listbox" aria-label="Tools">
          {matches.map((tool) => (
            <li key={tool.id}>
              <button
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(e) => {
                  e.preventDefault(); // keep focus in the textarea
                  pick(tool.title, tool.id);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-theme-subtle cursor-pointer"
              >
                <span className="block text-[12px] font-medium text-theme-text-primary">
                  {tool.title} {tool.isCustom && <span className="text-[10px] text-theme-text-muted">· custom</span>}
                </span>
                <span className="block text-[11px] text-theme-text-muted">{tool.description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
