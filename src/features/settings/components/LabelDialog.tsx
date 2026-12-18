"use client";

import { useState } from "react";
import type { Label } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useLabelActions, useLabels } from "../hooks/useLabels";

const COLORS = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"];

// "Add label" (no label passed) or "Edit label"
export function LabelDialog({ label, open, onClose }: { label?: Label; open: boolean; onClose: () => void }) {
  const { labels } = useLabels();
  const { createLabel, updateLabel } = useLabelActions();
  const [title, setTitle] = useState(label?.title ?? "");
  const [description, setDescription] = useState(label?.description ?? "");
  const [color, setColor] = useState(label?.color ?? COLORS[0]);
  const [showInSidebar, setShowInSidebar] = useState(label?.showInSidebar ?? true);
  const [showErrors, setShowErrors] = useState(false);

  const clean = title.trim().toLowerCase();
  const titleError = !clean
    ? "Label name is required"
    : !/^[a-z0-9_-]+$/.test(clean)
    ? "Use only letters, numbers, - and _ (no spaces)"
    : labels.some((l) => l.title === clean && l.id !== label?.id)
    ? "This label already exists"
    : "";

  const save = () => {
    if (titleError) return setShowErrors(true);
    const data = { title: clean, description: description.trim(), color, showInSidebar };
    if (label) updateLabel(label.id, data);
    else createLabel(data).catch(() => {}); // errors are shown by the hook
    if (!label) {
      setTitle("");
      setDescription("");
    }
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={label ? "Edit label" : "Add label"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{label ? "Update" : "Create"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Label name" error={showErrors ? titleError : ""}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. shipping" className="h-8 w-full" />
        </FormField>
        <FormField label="Description">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="When to use this label" className="h-8 w-full" />
        </FormField>
        <div>
          <p className="text-[12px] font-medium text-theme-text-primary mb-1">Color</p>
          <div className="flex items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                title={c}
                aria-label={`Color ${c}`}
                style={{ backgroundColor: c }}
                className={`w-6 h-6 rounded-full cursor-pointer ${color === c ? "ring-2 ring-offset-2 ring-zinc-900 dark:ring-zinc-100 ring-offset-theme-card" : ""}`}
              />
            ))}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Custom color" className="w-8 h-6 cursor-pointer bg-transparent" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={showInSidebar} onCheckedChange={setShowInSidebar} label="Show label in sidebar" />
          <span className="text-[12.5px] text-theme-text-primary">Show label in sidebar</span>
        </div>
      </div>
    </Dialog>
  );
}
