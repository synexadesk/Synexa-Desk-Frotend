"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { PDF_MAX_MB } from "../constants";
import { FormField } from "@/components/common/FormField";

// "Add a document": a web page URL or a PDF/TXT/MD file, with an optional name
export function AddDocumentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { currentAssistantId } = useCaptainAssistants();
  const { addUrlDocument, uploadDocument, isSaving } = useCaptainActions();
  const [type, setType] = useState<"url" | "pdf">("url");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const reset = () => {
    setUrl("");
    setFile(null);
    setName("");
    setError("");
  };

  const pickFile = (picked?: File) => {
    if (!picked) return;
    const isAllowed =
      picked.type === "application/pdf" ||
      picked.type === "text/plain" ||
      picked.type === "text/markdown" ||
      /\.(pdf|txt|md)$/i.test(picked.name);
    if (!isAllowed) return setError("Please select a valid PDF, TXT, or Markdown file");
    if (picked.size > PDF_MAX_MB * 1024 * 1024) return setError(`File size exceeds ${PDF_MAX_MB}MB limit`);
    setError("");
    setFile(picked);
    if (!name) setName(picked.name.replace(/\.(pdf|txt|md)$/i, ""));
  };

  const create = async () => {
    if (!currentAssistantId) return;
    let ok = false;
    if (type === "url") {
      if (!/^https?:\/\/\S+\.\S+/.test(url.trim())) return setError("Please provide a valid URL for the document");
      ok = await addUrlDocument({ assistantId: currentAssistantId, url: url.trim(), name: name.trim() });
    } else {
      if (!file) return setError("Please select a file");
      ok = await uploadDocument({ assistantId: currentAssistantId, file, name: name.trim() });
    }
    if (!ok) return;
    reset();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add a document"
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
        <div>
          <p className="text-[12px] font-medium text-theme-text-primary mb-1">Document Type</p>
          <div className="grid grid-cols-2 gap-2">
            {(["url", "pdf"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setError("");
                }}
                className={`h-9 flex items-center justify-center gap-1.5 rounded-lg border text-[12.5px] cursor-pointer ${
                  type === t ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected font-semibold text-theme-text-primary" : "border-theme-border-rim text-theme-text-muted"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{t === "url" ? "link" : "picture_as_pdf"}</span>
                {t === "url" ? "URL" : "PDF File"}
              </button>
            ))}
          </div>
        </div>

        {type === "url" ? (
          <FormField label="URL">
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enter the URL of the document" className="h-8 w-full" />
          </FormField>
        ) : (
          <FormField label="PDF / Text File" help={`Maximum file size: ${PDF_MAX_MB}MB`}>
            <label className="h-9 flex items-center gap-2 px-3 rounded-lg border border-dashed border-theme-border-rim text-[12px] text-theme-text-secondary cursor-pointer hover:bg-theme-subtle">
              <span className="material-symbols-outlined text-[16px]">upload_file</span>
              {file ? `${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)` : "Choose PDF, TXT, or MD file"}
              <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" className="hidden" aria-label="Choose PDF file" onChange={(e) => pickFile(e.target.files?.[0])} />
            </label>
          </FormField>
        )}

        <FormField label="Document Name (Optional)">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter a name for the document" className="h-8 w-full" />
        </FormField>

        {error && <p className="text-[11.5px] text-rose-500">{error}</p>}
      </div>
    </Dialog>
  );
}
