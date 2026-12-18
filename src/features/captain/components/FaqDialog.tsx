"use client";

import { useState } from "react";
import type { Faq } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { FormField } from "@/components/common/FormField";

const MAX_ANSWER = 10000;

// "Add an FAQ" (no faq passed) or "Update the FAQ"
export function FaqDialog({ faq, open, onClose }: { faq?: Faq; open: boolean; onClose: () => void }) {
  const { currentAssistantId } = useCaptainAssistants();
  const { saveFaq, isSaving } = useCaptainActions();
  const [question, setQuestion] = useState(faq?.question ?? "");
  const [answer, setAnswer] = useState(faq?.answer ?? "");
  const [showErrors, setShowErrors] = useState(false);

  const save = async () => {
    if (!question.trim() || !answer.trim() || !currentAssistantId) {
      setShowErrors(true);
      return;
    }
    const ok = await saveFaq({ id: faq?.id, assistantId: faq?.assistantId ?? currentAssistantId, question: question.trim(), answer: answer.trim() });
    if (!ok) return;
    if (!faq) {
      setQuestion("");
      setAnswer("");
    }
    setShowErrors(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={faq ? "Update the FAQ" : "Add an FAQ"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isSaving}>{faq ? "Update" : "Create"}</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Question" error={showErrors && !question.trim() ? "Please provide a valid question." : ""}>
          <Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Enter the question here" className="h-8 w-full" />
        </FormField>
        <FormField label="Answer" error={showErrors && !answer.trim() ? "Please provide a valid answer." : ""} help={`${answer.length.toLocaleString()} / ${MAX_ANSWER.toLocaleString()}`}>
          <textarea
            rows={6}
            maxLength={MAX_ANSWER}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter the answer here"
            className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-y"
          />
        </FormField>
      </div>
    </Dialog>
  );
}
