"use client";

import { useEffect, useState } from "react";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { useAuth } from "@/providers/AuthProvider";
import { useSelectedTicket } from "../hooks/useSelectedTicket";
import { useTicketStore } from "../hooks/useTicketStore";
import { Button } from "@/components/ui/button";
import { AI_AGENT, useTicketActions } from "../hooks/useTickets";
import { CHANNEL_LABELS } from "../constants";
import { StatusBadge } from "./StatusBadge";
import { TimeAgo } from "./TimeAgo";

// Top of the open ticket: #number, subject (editable), the AI and CSAT buttons, and who/where it came from
export function TicketHeader() {
  const { ticket, customer } = useSelectedTicket();
  const { updateTicket, setTicketAi, isChangingAi, sendCsat, isSendingCsat } = useTicketActions();
  const [subject, setSubject] = useState("");
  const { user } = useAuth();
  const viewers = useTicketStore((s) => (ticket ? s.viewers[ticket.id] : undefined));
  const others = (viewers ?? []).filter((v) => v.memberId !== user?.memberId); // the other agents with this ticket open

  // Show the ticket's subject (again) when another ticket is opened or it changed on the server
  useEffect(() => setSubject(ticket?.subject ?? ""), [ticket?.id, ticket?.subject]);

  if (!ticket) return null;

  // Saved when you press Enter or click outside (not on every key)
  const saveSubject = () => {
    const text = subject.trim();
    if (text && text !== ticket.subject) updateTicket(ticket.id, { subject: text });
    else setSubject(ticket.subject);
  };

  const isAiOn = ticket.assignee === AI_AGENT;
  const csatSent = ticket.tags.includes("csat-sent");
  const isDone = ticket.status === "solved" || ticket.status === "closed";

  return (
    <div className="px-4 py-2.5 bg-theme-panel border-b border-theme-border-subtle space-y-1">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[13px] text-theme-text-muted">#{ticket.number}</span>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          onBlur={saveSubject}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className="flex-1 min-w-0 bg-transparent text-[15px] font-bold text-theme-text-primary rounded px-1 -mx-1 hover:bg-theme-subtle focus:bg-theme-card focus:outline-none"
          title="Click to edit subject"
        />
        {/* The agent switches the AI on or off for THIS chat, and can send the satisfaction survey */}
        <button
          type="button"
          role="switch"
          aria-checked={isAiOn}
          disabled={isChangingAi}
          onClick={() => setTicketAi(ticket.id, !isAiOn)}
          title={isAiOn ? "Captain answers this chat. Click to turn the AI off." : "Captain is off in this chat. Click to turn the AI on."}
          className={`h-7 px-2.5 rounded-lg border text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60 transition-colors ${
            isAiOn ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" : "bg-theme-card text-theme-text-muted border-theme-border-rim hover:bg-theme-subtle"
          }`}
        >
          <span className="material-symbols-outlined text-[15px] leading-none">smart_toy</span>
          AI {isAiOn ? "on" : "off"}
        </button>
        <Button
          size="sm"
          variant="secondary"
          icon="star"
          disabled={csatSent || isSendingCsat}
          onClick={() => sendCsat(ticket.id)}
          title={csatSent ? "The satisfaction survey was already sent" : "Send the satisfaction survey (CSAT) to the customer"}
        >
          {csatSent ? "Survey sent" : "Send survey"}
        </Button>
        <StatusBadge status={ticket.status} />
        {/* Resolve (or open it again when it is already solved) */}
        {isDone ? (
          <Button size="sm" variant="secondary" icon="undo" onClick={() => updateTicket(ticket.id, { status: "open" })}>
            Reopen
          </Button>
        ) : (
          <Button size="sm" icon="check_circle" onClick={() => updateTicket(ticket.id, { status: "solved" })} title="Mark this ticket as solved">
            Resolve
          </Button>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-theme-text-muted">
        <ChannelIcon channel={ticket.channel} />
        <span className="font-semibold text-theme-text-primary">{customer?.name}</span>
        <span>· via {CHANNEL_LABELS[ticket.channel]}</span>
        <span>
          · created <TimeAgo date={ticket.createdAt} />
        </span>
        {ticket.orderNumber && <span>· order {ticket.orderNumber}</span>}
        {others.length > 0 && <ViewersPill names={others.map((v) => v.name)} />}
      </div>
    </div>
  );
}

// "Sara Khan is also viewing this ticket": someone else has it open right now, so two agents don't answer the same customer
function ViewersPill({ names }: { names: string[] }) {
  const who = names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]} and ${names.length - 1} others`;
  return (
    <span className="ml-auto flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10.5px] font-medium text-sky-700 dark:text-sky-300" title={names.join(", ")}>
      <span className="material-symbols-outlined text-[13px]">visibility</span>
      {who} {names.length === 1 ? "is" : "are"} also viewing this ticket
    </span>
  );
}
