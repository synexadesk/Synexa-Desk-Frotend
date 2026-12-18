"use client";

import { useEffect, useRef } from "react";
import { useSelectedTicket } from "../hooks/useSelectedTicket";
import { MessageBubble } from "./MessageBubble";

// The ticket thread (messages, notes, AI suggestions, history)
export function TicketMessages() {
  const { ticket, messages } = useSelectedTicket();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to the newest message when it changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [ticket?.id, messages.length]);

  if (!ticket) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <span className="material-symbols-outlined text-[36px] text-theme-text-dim">confirmation_number</span>
        <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">No ticket selected</p>
        <p className="text-[12px] text-theme-text-muted">Pick a ticket from the list to start working on it.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
