"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCaptainActions } from "../hooks/useCaptain";
import { FormField } from "@/components/common/FormField";

// "Create an assistant": name, description and the product it supports
export function CreateAssistantDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createAssistant, isSaving } = useCaptainActions();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [productName, setProductName] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const create = async () => {
    if (!name.trim() || !description.trim() || !productName.trim()) {
      setShowErrors(true);
      return;
    }
    const ok = await createAssistant({ name: name.trim(), description: description.trim(), productName: productName.trim() });
    if (!ok) return;
    setName("");
    setDescription("");
    setProductName("");
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Create an assistant"
      description="Fill out the details below to name your assistant, describe its purpose, and specify the product it will support."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={create} disabled={isSaving}>Create</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Name" error={showErrors && !name.trim() ? "The name is required" : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter assistant name" className="h-8 w-full" />
        </FormField>
        <FormField label="Description" error={showErrors && !description.trim() ? "The description is required" : ""}>
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter assistant description" className="h-8 w-full" />
        </FormField>
        <FormField label="Product Name" error={showErrors && !productName.trim() ? "The product name is required" : ""}>
          <Input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="Enter product name" className="h-8 w-full" />
        </FormField>
      </div>
    </Dialog>
  );
}
