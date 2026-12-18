"use client";

import { Ticket } from "@/types";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { InitialsAvatar } from "@/components/common/InitialsAvatar";
import { CHANNEL_LABELS } from "../constants";
import { isSlaRunning, REPLY_STATES } from "../constants";
import { LabelChip } from "./LabelChip";
import { ReplyStatePill } from "./ReplyStatePill";
import { SlaTimer } from "./SlaTimer";
import { TimeAgo } from "./TimeAgo";

interface TicketRowProps {
  ticket: Ticket;
  customerName: string;
  labelColors: Record<string, string>; // label title → colour (Settings → Labels)
  isSelected: boolean;
  onClick: () => void;
}

// One conversation card: channel + assignee, customer, subject, then the status pill and the labels.
// The background shows whose turn it is: pink = needs a reply, yellow = awaiting the customer, green = resolved.
export function TicketRow({ ticket, customerName, labelColors, isSelected, onClick }: TicketRowProps) {
  const state = ticket.replyState && ticket.replyState !== "ai_pending" ? REPLY_STATES[ticket.replyState] : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 space-y-1.5 cursor-pointer border-l-2 ${
        isSelected ? "bg-theme-selected border-l-zinc-900 dark:border-l-zinc-100" : `${state?.card ?? ""} border-l-transparent hover:bg-theme-card`
      }`}
    >
      {/* channel, assignee */}
      <div className="flex items-center gap-1.5 text-[11px] text-theme-text-muted">
        <ChannelIcon channel={ticket.channel} />
        <span>{CHANNEL_LABELS[ticket.channel]}</span>
        <span className={`ml-auto flex items-center gap-0.5 min-w-0 ${ticket.assignee ? "" : "text-rose-500"}`}>
          <span className="material-symbols-outlined text-[13px] leading-none">person</span>
          <span className="truncate">{ticket.assignee || "Unassigned"}</span>
        </span>
      </div>

      {/* customer + subject, time */}
      <div className="flex items-start gap-2">
        <InitialsAvatar name={customerName} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-[13px] font-semibold text-theme-text-primary">{customerName}</p>
            <span className="ml-auto flex items-center gap-1.5 flex-shrink-0 text-[10.5px] text-theme-text-dim">
              {ticket.slaDueAt && isSlaRunning(ticket) && <SlaTimer dueAt={ticket.slaDueAt} />}
              <TimeAgo date={ticket.updatedAt} />
            </span>
          </div>
          <p className="truncate text-[12px] text-theme-text-secondary">
            <span className="font-mono text-theme-text-dim">#{ticket.number}</span> {ticket.subject}
          </p>
        </div>
      </div>

      {/* status pill + labels */}
      {(state || ticket.tags.length > 0) && (
        <div className="flex flex-wrap items-center gap-1 pl-10">
          <ReplyStatePill state={ticket.replyState} />
          {ticket.tags.map((tag) => (
            <LabelChip key={tag} title={tag} color={labelColors[tag]} />
          ))}
        </div>
      )}
    </button>
  );
}
