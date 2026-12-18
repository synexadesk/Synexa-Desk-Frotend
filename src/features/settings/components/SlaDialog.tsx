"use client";

import { useState } from "react";
import type { SlaPolicy } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useSlaPolicyActions } from "../hooks/useSlaPolicies";

const UNITS = [
  { id: "minutes", label: "Minutes", factor: 1 },
  { id: "hours", label: "Hours", factor: 60 },
  { id: "days", label: "Days", factor: 1440 },
];

// Splits 120 minutes into { value: 2, unit: "hours" } for the form
function toForm(minutes: number) {
  const unit = [...UNITS].reverse().find((u) => minutes % u.factor === 0) ?? UNITS[0];
  return { value: String(minutes / unit.factor), unit: unit.id };
}

function TimeField({ label, value, unit, onChange }: { label: string; value: string; unit: string; onChange: (value: string, unit: string) => void }) {
  return (
    <FormField label={label}>
      <div className="flex gap-2">
        <Input type="number" min={1} value={value} onChange={(e) => onChange(e.target.value, unit)} className="h-8 w-24" aria-label={`${label} value`} />
        <Select value={unit} onChange={(e) => onChange(value, e.target.value)} className="h-8" aria-label={`${label} unit`}>
          {UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              {u.label}
            </option>
          ))}
        </Select>
      </div>
    </FormField>
  );
}

// "Add SLA policy" or edit one: how fast tickets must get a reply and be resolved
export function SlaDialog({ policy, onClose }: { policy?: SlaPolicy; onClose: () => void }) {
  const { savePolicy, isSaving } = useSlaPolicyActions();
  const [saveError, setSaveError] = useState("");
  const [name, setName] = useState(policy?.name ?? "");
  const [description, setDescription] = useState(policy?.description ?? "");
  const [first, setFirst] = useState(toForm(policy?.firstResponseMinutes ?? 60));
  const [next, setNext] = useState(toForm(policy?.nextResponseMinutes ?? 120));
  const [resolution, setResolution] = useState(toForm(policy?.resolutionMinutes ?? 1440));
  const [businessHoursOnly, setBusinessHoursOnly] = useState(policy?.businessHoursOnly ?? true);
  const [showErrors, setShowErrors] = useState(false);

  const minutes = (t: { value: string; unit: string }) => Number(t.value) * (UNITS.find((u) => u.id === t.unit)?.factor ?? 1);
  const errors = {
    name: !name.trim() ? "Policy name is required" : "",
    times: [first, next, resolution].some((t) => !(Number(t.value) > 0)) ? "Every time must be more than 0" : minutes(resolution) < minutes(first) ? "Resolution time can't be shorter than first response time" : "",
  };

  const save = async () => {
    if (errors.name || errors.times) return setShowErrors(true);
    const data = {
      name: name.trim(),
      description: description.trim(),
      firstResponseMinutes: minutes(first),
      nextResponseMinutes: minutes(next),
      resolutionMinutes: minutes(resolution),
      businessHoursOnly,
    };
    try {
      await savePolicy({ id: policy?.id, policy: data });
      onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save");
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={policy ? "Edit SLA policy" : "Add SLA policy"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {isSaving ? "Saving…" : policy ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Policy name" error={showErrors ? errors.name : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. VIP customers" className="h-8 w-full" />
        </FormField>
        <FormField label="Description">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Which tickets does it apply to?" className="h-8 w-full" />
        </FormField>
        <TimeField label="First response time" value={first.value} unit={first.unit} onChange={(value, unit) => setFirst({ value, unit })} />
        <TimeField label="Next response time" value={next.value} unit={next.unit} onChange={(value, unit) => setNext({ value, unit })} />
        <TimeField label="Resolution time" value={resolution.value} unit={resolution.unit} onChange={(value, unit) => setResolution({ value, unit })} />
        {showErrors && errors.times && <p className="text-[11px] text-rose-500">{errors.times}</p>}
        {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
        <div className="flex items-center gap-3">
          <Switch checked={businessHoursOnly} onCheckedChange={setBusinessHoursOnly} label="Only count business hours" />
          <span className="text-[12.5px] text-theme-text-primary">Only count time during business hours</span>
        </div>
      </div>
    </Dialog>
  );
}
