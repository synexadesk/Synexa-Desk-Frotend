"use client";

import { TicketMessage } from "@/types";
import { useTicketStore } from "../hooks/useTicketStore";
import { useTicketActions } from "../hooks/useTickets";
import { TimeAgo } from "./TimeAgo";
import { AiDraftBox } from "./AiDraftBox";

const initials = (name: string) =>
  name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();

// One item in the ticket thread. Looks different for each message kind.
export function MessageBubble({ message }: { message: TicketMessage }) {
  const setDraft = useTicketStore((s) => s.setDraft);

  // System line: "Status changed to Pending · Alex Mercer · 5m ago"
  if (message.kind === "event") {
    return (
      <div className="flex items-center justify-center gap-1 text-[10.5px] text-theme-text-dim">
        <span className="material-symbols-outlined text-[13px]">history</span>
        <span>
          {message.text} · {message.author} · <TimeAgo date={message.createdAt} />
        </span>
      </div>
    );
  }

  // Captain reply waiting for review
  if (message.kind === "draft") return <AiDraftBox message={message} />;

  // AI suggested reply with a button to copy it into the reply box
  if (message.kind === "ai") {
    return (
      <div className="max-w-2xl ml-auto p-3 rounded-xl bg-theme-cardalt border border-dashed border-emerald-500/40 space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10.5px]">
          <span className="material-symbols-outlined text-[14px] text-emerald-500">auto_awesome</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">AI suggested reply</span>
          <TimeAgo date={message.createdAt} className="ml-auto font-mono text-theme-text-dim" />
        </div>
        <p className="text-[12px] text-theme-text-secondary leading-relaxed">{message.text}</p>
        <button
          type="button"
          onClick={() => setDraft(message.text)}
          className="text-[10.5px] font-semibold text-theme-text-primary underline hover:text-emerald-500 cursor-pointer"
        >
          Use this reply
        </button>
      </div>
    );
  }

  const isCustomer = message.kind === "customer";
  const isNote = message.kind === "note";

  return (
    <div className={`flex items-start gap-2 max-w-2xl ${isCustomer ? "" : "ml-auto flex-row-reverse"}`}>
      <div className="w-7 h-7 rounded-full bg-theme-subtle border border-theme-border-rim flex items-center justify-center text-[10.5px] font-bold text-theme-text-primary flex-shrink-0">
        {initials(message.author)}
      </div>

      <div className={`space-y-1 ${isCustomer ? "" : "text-right"}`}>
        <div className={`flex items-center gap-2 text-[11px] ${isCustomer ? "" : "justify-end"}`}>
          <span className="font-semibold text-theme-text-primary">{message.author}</span>
          {isNote && (
            <span className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
              <span className="material-symbols-outlined text-[12px]">lock</span>
              Internal note
            </span>
          )}
          <TimeAgo date={message.createdAt} className="font-mono text-[10px] text-theme-text-dim" />
        </div>

        <div
          className={`p-3 rounded-xl text-[12px] text-left leading-relaxed whitespace-pre-wrap border ${
            isNote
              ? "bg-amber-500/10 border-amber-500/30 text-theme-text-primary"
              : isCustomer
              ? "bg-theme-bubble border-theme-border-subtle text-theme-text-secondary rounded-tl-none"
              : "bg-theme-bubble-agent border-theme-border-agent text-theme-text-primary rounded-tr-none"
          }`}
        >
          {message.text}
          {message.attachments?.length ? <MessageFiles files={message.attachments} /> : null}
        </div>

        {message.kind === "agent" && (message.deliveryStatus || message.sentBy) && <DeliveryStatus message={message} />}
      </div>
    </div>
  );
}

// Files in a message: pictures are shown small (click to open), other files as a link
function MessageFiles({ files }: { files: NonNullable<TicketMessage["attachments"]> }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {files.map((file) =>
        file.contentType.startsWith("image/") ? (
          <a key={file.id} href={file.url} target="_blank" rel="noreferrer" title={file.name}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a signed link from our API, not a static image */}
            <img src={file.url} alt={file.name} className="max-h-40 max-w-[240px] rounded-lg border border-theme-border-subtle object-cover" />
          </a>
        ) : (
          <a
            key={file.id}
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-theme-subtle text-[11.5px] text-theme-text-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[15px]">description</span>
            {file.name}
            <span className="text-theme-text-dim">{Math.max(1, Math.round(file.size / 1024))} KB</span>
          </a>
        ),
      )}
    </div>
  );
}

const STATUS_TEXT = { sending: "Sending…", sent: "✓ Sent", delivered: "✓✓ Delivered", read: "✓✓ Read" };

// Under a reply: who sent it (an agent, the AI, or an AI draft an agent approved) and did it reach the customer?
// A failed reply shows why, with a Retry button.
function DeliveryStatus({ message }: { message: TicketMessage }) {
  const { retryMessage } = useTicketActions();
  const by = message.sentBy ? `${message.sentBy} · ` : "";

  if (message.deliveryStatus === "failed") {
    return (
      <p className="text-[10.5px] text-rose-600 dark:text-rose-400">
        {by}Not sent: {message.error ?? "unknown error"} ·{" "}
        <button type="button" onClick={() => retryMessage(message.ticketId, message.id)} className="underline font-semibold cursor-pointer">
          Retry
        </button>
      </p>
    );
  }
  const parts = [message.sentBy, message.deliveryStatus ? STATUS_TEXT[message.deliveryStatus] : undefined].filter(Boolean);
  return <p className="text-[10.5px] text-theme-text-dim">{parts.join(" · ")}</p>;
}
