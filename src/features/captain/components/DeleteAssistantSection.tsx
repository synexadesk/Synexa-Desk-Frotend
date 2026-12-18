"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";

const WARNING =
  "This action is permanent. Deleting this assistant will remove it from all connected inboxes and permanently erase its custom tools and all generated knowledge.";

// Red "Delete <assistant>" area at the bottom of Settings → Basic
export function DeleteAssistantSection() {
  const { currentAssistant: assistant } = useCaptainAssistants();
  const { deleteAssistant } = useCaptainActions();
  const [confirm, setConfirm] = useState(false);
  if (!assistant) return null;

  return (
    <section className="flex items-end justify-between gap-4 pt-5 border-t border-theme-border-subtle">
      <div>
        <h2 className="text-[14px] font-semibold text-theme-text-primary">Delete Assistant</h2>
        <p className="text-[12px] text-theme-text-muted">{WARNING}</p>
      </div>
      <Button variant="danger" onClick={() => setConfirm(true)} className="flex-shrink-0">
        Delete {assistant.name}
      </Button>

      <ConfirmDialog
        open={confirm}
        title="Are you sure to delete the assistant?"
        description={WARNING}
        confirmLabel="Yes, delete"
        destructive
        onConfirm={() => {
          deleteAssistant(assistant.id);
          setConfirm(false);
        }}
        onCancel={() => setConfirm(false)}
      />
    </section>
  );
}
