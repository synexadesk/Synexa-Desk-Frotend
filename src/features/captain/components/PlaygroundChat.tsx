"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { RunDetails } from "../lib/playground";
import { RunDetailsView } from "./RunDetailsView";
import { AssistantAvatar } from "./AssistantAvatar";

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  run?: RunDetails;
}

interface PlaygroundChatProps {
  assistantName: string;
  messages: ChatMessage[];
  onSend: (text: string) => void;
  isThinking: boolean;
  testCustomers: { id: string; label: string }[];
  ticketId: string;
  onTicketChange: (ticketId: string) => void;
  onClear: () => void;
  isSetupOpen: boolean;
  onToggleSetup: () => void;
}

// Left side of the Playground: the test conversation
export function PlaygroundChat({ assistantName, messages, onSend, isThinking, testCustomers, ticketId, onTicketChange, onClear, isSetupOpen, onToggleSetup }: PlaygroundChatProps) {
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, isThinking]);

  const send = () => {
    if (!text.trim() || isThinking) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-theme-border-subtle">
        <p className="flex-1 text-[12px] text-theme-text-muted">
          Test your assistant with the real AI. Nobody is contacted and nothing is saved: tools only read.
        </p>
        <select
          value={ticketId}
          onChange={(e) => onTicketChange(e.target.value)}
          aria-label="Test customer"
          title="Test as the customer of a ticket, so the AI can look up their orders"
          className="h-8 max-w-[220px] px-2 rounded-lg bg-theme-card text-[12px] text-theme-text-primary border border-theme-border-rim"
        >
          <option value="">No test customer</option>
          {testCustomers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        {messages.length > 0 && (
          <Button size="sm" variant="ghost" icon="delete_sweep" onClick={onClear}>
            Clear conversation
          </Button>
        )}
        <Button size="sm" variant={isSetupOpen ? "primary" : "secondary"} icon="tune" onClick={onToggleSetup} title="Toggle test setup">
          Test setup
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && <p className="py-16 text-center text-[12.5px] text-theme-text-muted">Send a message to start testing. Choose a test customer above if the AI should look up real orders.</p>}

        {messages.map((message, i) =>
          message.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[75%]">
                <p className="text-right text-[10.5px] text-theme-text-muted mb-0.5">You</p>
                <p className="px-3 py-2 rounded-xl rounded-tr-none bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[12.5px] whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          ) : (
            <div key={i} className="flex gap-2">
              <AssistantAvatar assistant={{ name: assistantName }} size={28} />
              <div className="max-w-[75%] space-y-1">
                <p className="text-[10.5px] text-theme-text-muted">Assistant</p>
                <p className="px-3 py-2 rounded-xl rounded-tl-none bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary whitespace-pre-wrap">{message.text}</p>
                {message.run && <RunDetailsView run={message.run} />}
              </div>
            </div>
          )
        )}
        {isThinking && <p className="text-[12px] text-theme-text-muted">{assistantName} is thinking…</p>}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 p-3 border-t border-theme-border-subtle bg-theme-panel">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type your message..."
          aria-label="Type your message"
          className="flex-1 h-9 px-3 rounded-lg bg-theme-card text-[12.5px] text-theme-text-primary placeholder:text-theme-text-dim border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
        />
        <Button icon="send" onClick={send} disabled={!text.trim() || isThinking} title="Send message">
          Send
        </Button>
      </div>
    </div>
  );
}
