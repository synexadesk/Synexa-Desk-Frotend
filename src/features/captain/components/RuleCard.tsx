"use client";

import { useState } from "react";
import type { CaptainRule } from "@/types";
import { Button } from "@/components/ui/button";

interface RuleCardProps {
  rule: CaptainRule;
  isSelected: boolean;
  showCheckbox: boolean;
  onToggleSelect: () => void;
  onSave: (content: string) => void;
  onDelete: () => void;
}

// One guardrail / response guideline: tick it, edit it in place, or delete it
export function RuleCard({ rule, isSelected, showCheckbox, onToggleSelect, onSave, onDelete }: RuleCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(rule.content);

  if (isEditing) {
    return (
      <li className="p-3 rounded-xl bg-theme-card border border-zinc-400 dark:border-zinc-500 space-y-2">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Edit rule"
          className="w-full p-2 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-none"
        />
        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={!text.trim()}
            onClick={() => {
              onSave(text.trim());
              setIsEditing(false);
            }}
          >
            Update changes
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setText(rule.content);
              setIsEditing(false);
            }}
          >
            Cancel
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li className={`group flex items-start gap-3 p-3 rounded-xl bg-theme-card border ${isSelected ? "border-zinc-500" : "border-theme-border-rim"}`}>
      <input
        type="checkbox"
        checked={isSelected}
        onChange={onToggleSelect}
        aria-label="Select rule"
        className={`mt-0.5 ${showCheckbox || isSelected ? "" : "opacity-0 group-hover:opacity-100"}`}
      />
      <p className="flex-1 text-[12.5px] text-theme-text-primary">{rule.content}</p>
      <div className="flex gap-0.5 flex-shrink-0">
        <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={() => setIsEditing(true)} />
        <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={onDelete} />
      </div>
    </li>
  );
}
