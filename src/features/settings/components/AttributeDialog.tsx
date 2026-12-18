"use client";

import { useState } from "react";
import type { CustomAttribute } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useCustomAttributeActions, useCustomAttributes } from "../hooks/useCustomAttributes";

const TYPES: CustomAttribute["type"][] = ["text", "number", "link", "date", "list", "checkbox"];
const toKey = (name: string) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

// "Add custom attribute" or edit one. The key is made from the name and can't change later.
export function AttributeDialog({ attribute, model, open, onClose }: { attribute?: CustomAttribute; model: CustomAttribute["model"]; open: boolean; onClose: () => void }) {
  const { attributes } = useCustomAttributes();
  const { saveAttribute, isSaving } = useCustomAttributeActions();
  const [requiredBeforeSolve, setRequiredBeforeSolve] = useState(attribute?.requiredBeforeSolve ?? false);
  const [saveError, setSaveError] = useState("");
  const [displayName, setDisplayName] = useState(attribute?.displayName ?? "");
  const [key, setKey] = useState(attribute?.key ?? "");
  const [keyEdited, setKeyEdited] = useState(false);
  const [type, setType] = useState<CustomAttribute["type"]>(attribute?.type ?? "text");
  const [values, setValues] = useState(attribute?.values.join(", ") ?? "");
  const [description, setDescription] = useState(attribute?.description ?? "");
  const [showErrors, setShowErrors] = useState(false);

  const finalKey = attribute ? attribute.key : keyEdited ? key : toKey(displayName);
  const valueList = values.split(",").map((v) => v.trim()).filter(Boolean);
  const errors = {
    name: !displayName.trim() ? "Display name is required" : "",
    key: !finalKey ? "Key is required" : attributes.some((a) => a.key === finalKey && a.model === model && a.id !== attribute?.id) ? "This key is already used" : "",
    values: type === "list" && valueList.length < 2 ? "Add at least 2 options, separated by commas" : "",
  };

  const save = async () => {
    if (errors.name || errors.key || errors.values) return setShowErrors(true);
    const data = { model, displayName: displayName.trim(), key: finalKey, type, values: type === "list" ? valueList : [], description: description.trim(), requiredBeforeSolve };
    try {
      await saveAttribute({ id: attribute?.id, attribute: data });
    } catch (error) {
      return setSaveError(error instanceof Error ? error.message : "Could not save");
    }
    setSaveError("");
    if (!attribute) {
      setDisplayName("");
      setKey("");
      setKeyEdited(false);
      setValues("");
      setDescription("");
    }
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={attribute ? "Edit custom attribute" : `Add ${model} attribute`}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {isSaving ? "Saving…" : attribute ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Display name" error={showErrors ? errors.name : ""}>
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Order number" className="h-8 w-full" />
        </FormField>
        <FormField label="Key" help={attribute ? "The key can't be changed." : "Used in automations and the API."} error={showErrors ? errors.key : ""}>
          <Input
            value={finalKey}
            disabled={!!attribute}
            onChange={(e) => {
              setKey(toKey(e.target.value));
              setKeyEdited(true);
            }}
            className="h-8 w-full font-mono"
          />
        </FormField>
        <FormField label="Type">
          <Select value={type} onChange={(e) => setType(e.target.value as CustomAttribute["type"])} className="h-8 w-full capitalize" disabled={!!attribute}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </FormField>
        {type === "list" && (
          <FormField label="Options" help="Separate options with commas" error={showErrors ? errors.values : ""}>
            <Input value={values} onChange={(e) => setValues(e.target.value)} placeholder="Bronze, Silver, Gold" className="h-8 w-full" />
          </FormField>
        )}
        <FormField label="Description">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is it for?" className="h-8 w-full" />
        </FormField>
        {model === "conversation" && (
          <label className="flex items-center gap-2 cursor-pointer text-[12.5px] text-theme-text-primary">
            <input type="checkbox" checked={requiredBeforeSolve} onChange={(e) => setRequiredBeforeSolve(e.target.checked)} className="accent-emerald-600" />
            Must be filled before a ticket can be solved
          </label>
        )}
        {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
      </div>
    </Dialog>
  );
}
