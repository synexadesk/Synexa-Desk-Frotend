"use client";

import { useState } from "react";
import type { AutomationAction, Macro } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useMacroActions } from "../hooks/useMacros";
import { useRuleOptions } from "../hooks/useRuleOptions";
import { RuleRows, rowsComplete } from "./RuleRows";

// "Add macro" or edit one: name, who can use it, list of actions
export function MacroDialog({ macro, open, onClose }: { macro?: Macro; open: boolean; onClose: () => void }) {
  const { saveMacro, isSaving } = useMacroActions();
  const [saveError, setSaveError] = useState("");
  const { macroActions: actionOptions } = useRuleOptions(); // macros may also change Shopify orders
  const [name, setName] = useState(macro?.name ?? "");
  const [visibility, setVisibility] = useState<Macro["visibility"]>(macro?.visibility ?? "personal");
  const [actions, setActions] = useState<AutomationAction[]>(macro?.actions ?? [{ type: "add_label", value: "" }]);
  const [showErrors, setShowErrors] = useState(false);

  const errors = { name: !name.trim() ? "Macro name is required" : "", actions: !rowsComplete(actions, actionOptions, "type") ? "Fill in every action" : "" };

  const save = async () => {
    if (errors.name || errors.actions) return setShowErrors(true);
    try {
      await saveMacro({ id: macro?.id, macro: { name: name.trim(), visibility, actions } });
    } catch (error) {
      return setSaveError(error instanceof Error ? error.message : "Could not save"); // e.g. only administrators make public macros
    }
    setSaveError("");
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={macro ? "Edit macro" : "Add macro"}
      description="A macro runs several actions on a ticket with one click."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {isSaving ? "Saving…" : macro ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <FormField label="Macro name" error={showErrors ? errors.name : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Courier delay apology" className="h-8 w-full" />
        </FormField>
        <div>
          <p className="text-[12px] font-medium text-theme-text-primary mb-1">Visibility</p>
          <div className="flex gap-4 text-[12.5px] text-theme-text-primary">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" checked={visibility === "personal"} onChange={() => setVisibility("personal")} /> Personal — only you
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" checked={visibility === "public"} onChange={() => setVisibility("public")} /> Public — every agent
            </label>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[12px] font-medium text-theme-text-primary">Actions (run in this order)</p>
          <RuleRows kind="action" rows={actions} options={actionOptions} onChange={setActions} newRow={() => ({ type: "add_label", value: "" })} />
          {showErrors && errors.actions && <p className="text-[11px] text-rose-500">{errors.actions}</p>}
          {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
        </div>
      </div>
    </Dialog>
  );
}
