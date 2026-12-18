"use client";

import { useState } from "react";
import type { CustomTool } from "@/types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useCaptainActions, useCaptainAssistants, useCaptainScenarios, useCaptainTools } from "../hooks/useCaptain";
import { TOOL_SOFT_LIMIT } from "../constants";
import { MoreMenu } from "@/components/common/MoreMenu";
import { ToolDialog } from "./ToolDialog";
import { ToolViewDialog } from "./ToolViewDialog";

// Tools tab: the current assistant's custom tools
export function ToolList() {
  const { currentAssistantId } = useCaptainAssistants();
  const { tools, isLoading } = useCaptainTools(currentAssistantId);
  const { scenarios } = useCaptainScenarios(currentAssistantId);
  const { toggleTool, deleteTool } = useCaptainActions();
  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<CustomTool | null>(null);
  const [viewing, setViewing] = useState<CustomTool | null>(null);
  const [toDelete, setToDelete] = useState<CustomTool | null>(null);
  const [toDisable, setToDisable] = useState<{ tool: CustomTool; count: number } | null>(null);

  const mine = tools;

  // Enabled scenarios that mention this tool
  const scenariosUsing = (tool: CustomTool) =>
    scenarios.filter((s) => s.enabled && s.instruction.includes(`tool://${tool.id}`)).length;

  const onToggle = (tool: CustomTool) => {
    const count = scenariosUsing(tool);
    if (tool.enabled && count > 0) setToDisable({ tool, count });
    else toggleTool(tool.id, !tool.enabled);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <p className="flex-1 text-[12.5px] text-theme-text-muted">Connect your assistant with external APIs and services, so it can fetch data and perform actions on your behalf.</p>
        <Button icon="add" onClick={() => setIsCreating(true)}>
          Create a new tool
        </Button>
      </div>

      {mine.length > TOOL_SOFT_LIMIT && (
        <p className="px-3 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[12px] text-amber-800 dark:text-amber-200">
          Having more than {TOOL_SOFT_LIMIT} tools may reduce the assistant&apos;s reliability in selecting the right tool. Consider removing unused tools for better results.
        </p>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-[12px] text-theme-text-muted">Loading tools...</p>
      ) : mine.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-theme-border-rim">
          <span className="material-symbols-outlined text-[32px] text-theme-text-dim">build</span>
          <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">No custom tools available</p>
          <p className="mx-auto max-w-md text-[12px] text-theme-text-muted">
            Create custom tools to connect your assistant with external APIs and services, enabling it to fetch data and perform actions on your behalf.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {mine.map((tool) => (
            <li key={tool.id} className={`flex items-start gap-3 p-3 rounded-xl bg-theme-card border border-theme-border-rim ${tool.enabled ? "" : "opacity-70"}`}>
              <span className="material-symbols-outlined text-[20px] text-theme-text-muted mt-0.5">build</span>
              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="text-[13px] font-semibold text-theme-text-primary">{tool.title}</p>
                <p className="text-[12px] text-theme-text-secondary">{tool.description}</p>
                <p className="text-[11px] font-mono text-theme-text-muted truncate">
                  <span className="px-1 rounded bg-theme-subtle font-bold">{tool.method}</span> {tool.endpointUrl}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-[11px] ${tool.enabled ? "text-emerald-600 dark:text-emerald-400" : "text-theme-text-muted"}`}>{tool.enabled ? "Enabled" : "Disabled"}</span>
                <Switch checked={tool.enabled} onCheckedChange={() => onToggle(tool)} label={`Toggle ${tool.title}`} />
                <MoreMenu
                  items={[
                    { label: "View tool", icon: "visibility", onClick: () => setViewing(tool) },
                    { label: "Edit tool", icon: "edit", onClick: () => setEditing(tool) },
                    { label: "Delete tool", icon: "delete", danger: true, onClick: () => setToDelete(tool) },
                  ]}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <ToolDialog open={isCreating} onClose={() => setIsCreating(false)} />
      {editing && <ToolDialog key={editing.id} tool={editing} open onClose={() => setEditing(null)} />}
      {viewing && <ToolViewDialog tool={viewing} onClose={() => setViewing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        title="Delete Custom Tool"
        description="Are you sure you want to delete this custom tool? This action cannot be undone."
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          if (toDelete) deleteTool(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
      <ConfirmDialog
        open={!!toDisable}
        title={`Disable ${toDisable?.tool.title}?`}
        description={`This tool is used by ${toDisable?.count} enabled scenario(s). Disabling it may cause them to stop working as expected.`}
        confirmLabel="Disable tool"
        destructive
        onConfirm={() => {
          if (toDisable) toggleTool(toDisable.tool.id, false);
          setToDisable(null);
        }}
        onCancel={() => setToDisable(null)}
      />
    </div>
  );
}
