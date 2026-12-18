"use client";

import { useState } from "react";
import type { Scenario } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { FormField } from "@/components/common/FormField";
import { ToolMentionTextarea } from "./ToolMentionTextarea";

// "Create a scenario" (no scenario passed) or edit one: Title, Description, How to handle
export function ScenarioDialog({ scenario, open, onClose }: { scenario?: Scenario; open: boolean; onClose: () => void }) {
  const { currentAssistantId } = useCaptainAssistants();
  const { saveScenario, isSaving } = useCaptainActions();
  const [title, setTitle] = useState(scenario?.title ?? "");
  const [description, setDescription] = useState(scenario?.description ?? "");
  const [instruction, setInstruction] = useState(scenario?.instruction ?? "");
  const [showErrors, setShowErrors] = useState(false);

  const save = async () => {
    if (!title.trim() || !description.trim() || !instruction.trim() || !currentAssistantId) {
      setShowErrors(true);
      return;
    }
    const ok = await saveScenario({ assistantId: currentAssistantId, id: scenario?.id, title: title.trim(), description: description.trim(), instruction: instruction.trim() });
    if (!ok) return;
    if (!scenario) {
      setTitle("");
      setDescription("");
      setInstruction("");
    }
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={scenario ? "Edit scenario" : "Create a scenario"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>{scenario ? "Update changes" : "Create"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Title" error={showErrors && !title.trim() ? "Scenario name is required" : ""}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter a name for the scenario" className="h-8 w-full" />
        </FormField>
        <FormField label="Description" error={showErrors && !description.trim() ? "Scenario description is required" : ""}>
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe how and where this scenario will be used" className="h-8 w-full" />
        </FormField>
        <div className="space-y-1">
          <span className="text-[12px] font-medium text-theme-text-primary">How to handle</span>
          <ToolMentionTextarea value={instruction} onChange={setInstruction} placeholder="Describe how and where this scenario will be handled" ariaLabel="How to handle" />
          {showErrors && !instruction.trim() && <p className="text-[11px] text-rose-500">Scenario content is required</p>}
        </div>
      </div>
    </Dialog>
  );
}
