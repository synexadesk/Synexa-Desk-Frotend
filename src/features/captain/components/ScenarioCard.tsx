"use client";

import { useState } from "react";
import type { Scenario } from "@/types";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useCaptainActions } from "../hooks/useCaptain";
import { toolIdsFromInstruction } from "../lib/tools";
import { ToolText } from "./ToolText";

interface ScenarioCardProps {
  scenario: Scenario;
  isSelected: boolean;
  showCheckbox: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

// One scenario: title, when it applies, how to handle it, tools used, on/off
export function ScenarioCard({ scenario, isSelected, showCheckbox, onToggleSelect, onEdit, onDelete }: ScenarioCardProps) {
  const { toggleScenario } = useCaptainActions();
  const [expanded, setExpanded] = useState(false);
  const tools = toolIdsFromInstruction(scenario.instruction);

  return (
    <li className={`group p-3 rounded-xl bg-theme-card border space-y-2 ${isSelected ? "border-zinc-500" : "border-theme-border-rim"}`}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label={`Select ${scenario.title}`}
          className={`mt-1 ${showCheckbox || isSelected ? "" : "opacity-0 group-hover:opacity-100"}`}
        />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-theme-text-primary">{scenario.title}</p>
          <p className="text-[12px] text-theme-text-muted">{scenario.description}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-[11px] ${scenario.enabled ? "text-emerald-600 dark:text-emerald-400" : "text-theme-text-muted"}`}>{scenario.enabled ? "Enabled" : "Disabled"}</span>
          <Switch checked={scenario.enabled} onCheckedChange={() => toggleScenario(scenario.assistantId, scenario.id, !scenario.enabled)} label={`Toggle ${scenario.title}`} />
          <Button size="icon" variant="ghost" icon="edit" title="Edit" onClick={onEdit} />
          <Button size="icon" variant="ghost" icon="delete" title="Delete" onClick={onDelete} />
        </div>
      </div>

      <div className="pl-7">
        <div className="p-2.5 rounded-lg bg-theme-cardalt border border-theme-border-subtle">
          <ToolText text={scenario.instruction} className={`text-[12px] text-theme-text-secondary ${expanded ? "" : "line-clamp-3"}`} />
          <button type="button" onClick={() => setExpanded(!expanded)} className="mt-1 text-[11px] font-semibold text-theme-text-primary underline cursor-pointer">
            {expanded ? "Show less" : "Show more"}
          </button>
        </div>
        {tools.length > 0 && <p className="mt-1.5 text-[11px] text-theme-text-muted">Tools used : {tools.map((t) => `@${t}`).join(", ")}</p>}
      </div>
    </li>
  );
}
