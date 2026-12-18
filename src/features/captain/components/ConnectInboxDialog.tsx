"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useInboxes } from "@/features/settings/hooks/useInboxes";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { FormField } from "@/components/common/FormField";

// "Connect an Inbox": only inboxes that no assistant uses yet (one assistant per inbox)
export function ConnectInboxDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { currentAssistantId } = useCaptainAssistants();
  const { inboxes } = useInboxes();
  const { attachInbox } = useCaptainActions();
  const [inboxId, setInboxId] = useState("");
  const [showError, setShowError] = useState(false);

  const free = inboxes.filter((i) => !i.assistantId);

  const connect = () => {
    if (!inboxId || !currentAssistantId) {
      setShowError(true);
      return;
    }
    attachInbox(currentAssistantId, inboxId);
    setInboxId("");
    setShowError(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Connect an Inbox"
      description="Choose an inbox to connect with the assistant."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={connect} disabled={free.length === 0}>
            Connect
          </Button>
        </div>
      }
    >
      {free.length === 0 ? (
        <p className="text-[12px] text-theme-text-muted">Every inbox already has an assistant. Disconnect one from its assistant first.</p>
      ) : (
        <FormField label="Inbox" error={showError ? "An inbox selection is required." : ""}>
          <Select value={inboxId} onChange={(e) => setInboxId(e.target.value)} className="h-8 w-full" aria-label="Inbox">
            <option value="">Choose the inbox to deploy the assistant.</option>
            {free.map((inbox) => (
              <option key={inbox.id} value={inbox.id}>
                {inbox.name}
              </option>
            ))}
          </Select>
        </FormField>
      )}
    </Dialog>
  );
}
