"use client";

import { useEffect, useState, useRef } from "react";
import { TicketStatus } from "@/types";
import { Select } from "@/components/ui/select";
import { useTicketStore } from "../hooks/useTicketStore";
import { useSelectedTicket } from "../hooks/useSelectedTicket";
import { useTicketActions } from "../hooks/useTickets";
import { CHANNEL_LABELS, STATUS_LABELS } from "../constants";
import { CannedResponseMenu } from "./CannedResponseMenu";
import { WhatsAppTemplateButton } from "./WhatsAppTemplateButton";
import { useProfile } from "@/features/profile/hooks/useProfile";

// Statuses an agent can pick when submitting (New and Closed are set by the system)
const SUBMIT_STATUSES: TicketStatus[] = ["open", "pending", "on_hold", "solved"];

// Bottom of the open ticket: Public reply / Internal note + "Submit as <status>"
export function TicketComposer() {
  const { ticket } = useSelectedTicket();
  const { draft, setDraft } = useTicketStore();
  const { sendMessage, sendFile, updateTicket, isSending, isSendingFile } = useTicketActions();
  const [mode, setMode] = useState<"agent" | "note">("agent");
  const [file, setFile] = useState<File | null>(null); // an attachment to send with the reply
  const fileInput = useRef<HTMLInputElement>(null);
  const [submitAs, setSubmitAs] = useState<TicketStatus>("open");
  // From Profile settings → Preferences
  const { sendHotkey, signature, signatureEnabled } = useProfile().profile;

  // When another ticket is opened, default "Submit as" to its current status (New → Open)
  useEffect(() => {
    if (ticket) setSubmitAs(ticket.status === "new" || ticket.status === "closed" ? "open" : ticket.status);
  }, [ticket?.id, ticket?.status]);

  if (!ticket) return null;

  const isClosed = ticket.status === "closed";
  const isBusy = isSending || isSendingFile;
  const canSubmit = !isClosed && !isBusy && (draft.trim() !== "" || !!file || submitAs !== ticket.status);

  const submit = async () => {
    if (!canSubmit) return;
    // Public replies get your signature at the end (if turned on)
    const text = mode === "agent" && signatureEnabled && signature ? `${draft.trim()}\n\n${signature}` : draft.trim();
    if (file) {
      await sendFile({ ticketId: ticket.id, kind: mode, text, file }); // the file, with the text (if any)
      setFile(null);
      setDraft("");
    } else if (draft.trim()) {
      await sendMessage(ticket.id, mode, text); // reply → the customer's channel; note → only the team
      setDraft("");
    }
    if (submitAs !== ticket.status) updateTicket(ticket.id, { status: submitAs });
  };

  if (isClosed) {
    return (
      <div className="p-3 bg-theme-panel border-t border-theme-border-subtle text-center text-[11.5px] text-theme-text-muted">
        This ticket is closed. If the customer writes again, a new follow-up ticket is created.
      </div>
    );
  }

  return (
    <div className="p-2.5 bg-theme-panel border-t border-theme-border-subtle space-y-1.5">
      {/* Public reply / Internal note tabs */}
      <div className="flex items-center gap-1 bg-theme-card p-0.5 rounded-lg border border-theme-border-subtle w-fit">
        <button
          type="button"
          onClick={() => setMode("agent")}
          className={`px-2.5 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer ${
            mode === "agent" ? "bg-theme-subtle text-theme-text-primary" : "text-theme-text-muted"
          }`}
        >
          Public reply · {CHANNEL_LABELS[ticket.channel]}
        </button>
        <button
          type="button"
          onClick={() => setMode("note")}
          className={`px-2.5 py-0.5 rounded text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer ${
            mode === "note" ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "text-theme-text-muted"
          }`}
        >
          <span className="material-symbols-outlined text-[13px]">lock</span>
          Internal note
        </button>
        {ticket.channel === "whatsapp" && ticket.inboxId && <WhatsAppTemplateButton ticketId={ticket.id} inboxId={ticket.inboxId} />}
      </div>

      <div
        className={`relative rounded-lg p-2 border ${
          mode === "note" ? "bg-amber-500/5 border-amber-500/30" : "bg-theme-card border-theme-border-rim"
        }`}
      >
        <CannedResponseMenu draft={draft} setDraft={setDraft} />
        <textarea
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            const send = sendHotkey === "enter" ? !e.shiftKey && !e.metaKey && !e.ctrlKey : e.metaKey || e.ctrlKey;
            if (send) {
              e.preventDefault();
              submit().catch(() => {}); // errors are shown by the hook
            }
          }}
          placeholder={mode === "note" ? "Only your team will see this note..." : "Write a reply... (type / for canned responses)"}
          className="w-full bg-transparent text-[12px] text-theme-text-primary placeholder:text-theme-text-dim focus:outline-none resize-none leading-relaxed"
        />

        {file && (
          <div className="flex items-center gap-1.5 mb-1.5 px-2 py-1 rounded-md bg-theme-subtle text-[11.5px] text-theme-text-primary w-fit max-w-full">
            <span className="material-symbols-outlined text-[14px]">attach_file</span>
            <span className="truncate">{file.name}</span>
            <span className="text-theme-text-dim">({Math.max(1, Math.round(file.size / 1024))} KB)</span>
            <button type="button" onClick={() => setFile(null)} aria-label="Remove the file" className="material-symbols-outlined text-[14px] text-theme-text-muted hover:text-theme-text-primary cursor-pointer">
              close
            </button>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1.5 border-t border-theme-border-subtle">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            title="Attach a file"
            aria-label="Attach a file"
            className="material-symbols-outlined text-[18px] text-theme-text-muted hover:text-theme-text-primary cursor-pointer"
          >
            attach_file
          </button>
          <input
            ref={fileInput}
            type="file"
            hidden
            aria-label="File to send"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              e.target.value = ""; // the same file can be picked again
            }}
          />
          <span className="font-mono text-[10px] text-theme-text-dim mr-auto">{sendHotkey === "enter" ? "Enter" : "Cmd/Ctrl+Enter"} to submit</span>
          <span className="text-[11px] text-theme-text-muted">Submit as</span>
          <Select
            value={submitAs}
            onChange={(e) => setSubmitAs(e.target.value as TicketStatus)}
            className="h-7 text-[11.5px]"
          >
            {SUBMIT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </Select>
          <button
            type="button"
            onClick={() => submit().catch(() => {})}
            disabled={!canSubmit}
            className="h-7 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-[11px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isBusy ? "Sending…" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
