"use client";

import { useState } from "react";
import type { CustomRole } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useCustomRoleActions, useCustomRoles } from "../hooks/useCustomRoles";
import { PERMISSIONS } from "../constants";

// Create or edit a role between Agent and Administrator
export function CustomRoleDialog({ role, onClose }: { role?: CustomRole; onClose: () => void }) {
  const { roles: customRoles } = useCustomRoles();
  const { saveRole, isSaving } = useCustomRoleActions();
  const [saveError, setSaveError] = useState("");
  const [name, setName] = useState(role?.name ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [permissions, setPermissions] = useState<string[]>(role?.permissions ?? []);
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    name: !name.trim() ? "Name is required" : customRoles.some((r) => r.name.toLowerCase() === name.trim().toLowerCase() && r.id !== role?.id) ? "A role with this name exists" : "",
    permissions: permissions.length === 0 ? "Pick at least one permission" : "",
  };

  const save = async () => {
    if (errors.name || errors.permissions || isSaving) return setShowErrors(true);
    try {
      await saveRole({ id: role?.id, role: { name: name.trim(), description: description.trim(), permissions } });
      onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save");
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={role ? "Edit custom role" : "Add custom role"}
      description="Give agents only the access they need. Pick the role in Settings → Agents."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {isSaving ? "Saving…" : role ? "Update" : "Create"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Name" error={showErrors ? errors.name : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Support lead" className="h-8 w-full" />
        </FormField>
        <FormField label="Description">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What this role is for" className="h-8 w-full" />
        </FormField>
        <FormField label="Permissions" error={showErrors ? errors.permissions : ""}>
          <div className="space-y-1.5">
            {PERMISSIONS.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-[12.5px] text-theme-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissions.includes(p.id)}
                  onChange={() => setPermissions(permissions.includes(p.id) ? permissions.filter((x) => x !== p.id) : [...permissions, p.id])}
                  className="accent-emerald-600"
                />
                {p.label}
              </label>
            ))}
          </div>
        </FormField>
        {saveError && <p className="text-[11px] text-rose-500">{saveError}</p>}
      </div>
    </Dialog>
  );
}
