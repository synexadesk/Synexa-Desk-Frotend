"use client";

import { useState } from "react";
import type { CannedResponse } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useCannedResponseActions, useCannedResponses } from "../hooks/useCannedResponses";

// "Add canned response" or edit one: a short code and the full reply text
export function CannedResponseDialog({ response, open, onClose }: { response?: CannedResponse; open: boolean; onClose: () => void }) {
  const { cannedResponses } = useCannedResponses();
  const { saveCannedResponse } = useCannedResponseActions();
  const [shortCode, setShortCode] = useState(response?.shortCode ?? "");
  const [content, setContent] = useState(response?.content ?? "");
  const [showErrors, setShowErrors] = useState(false);

  const code = shortCode.trim().toLowerCase().replace(/^\//, "");
  const errors = {
    code: !code
      ? "Short code is required"
      : !/^[a-z0-9_-]+$/.test(code)
      ? "Use only letters, numbers, - and _ (no spaces)"
      : cannedResponses.some((r) => r.shortCode === code && r.id !== response?.id)
      ? "This short code is already used"
      : "",
    content: !content.trim() ? "Content is required" : "",
  };

  const save = () => {
    if (errors.code || errors.content) return setShowErrors(true);
    saveCannedResponse({ id: response?.id, shortCode: code, content: content.trim() });
    if (!response) {
      setShortCode("");
      setContent("");
    }
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={response ? "Edit canned response" : "Add canned response"}
      description="Agents type / and the short code in the reply box to insert it."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{response ? "Update" : "Create"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Short code" error={showErrors ? errors.code : ""}>
          <Input value={shortCode} onChange={(e) => setShortCode(e.target.value)} placeholder="e.g. tracking" className="h-8 w-full font-mono" />
        </FormField>
        <FormField label="Content" error={showErrors ? errors.content : ""}>
          <textarea
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="The full reply"
            className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
          />
        </FormField>
      </div>
    </Dialog>
  );
}
