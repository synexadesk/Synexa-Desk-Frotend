"use client";

import { useState } from "react";
import type { Assistant } from "@/types";
import {
  useCaptainActions,
  useCaptainAssistants,
  useCaptainKnowledge,
  useCaptainScenarios,
  usePlaygroundAsk,
} from "../hooks/useCaptain";
import { useTickets } from "@/features/tickets/hooks/useTickets";
import { PlaygroundChat, ChatMessage } from "./PlaygroundChat";
import { TestSetupPanel } from "./TestSetupPanel";
import type { SetupItem } from "./SetupItemList";

type Kind = "scenarios" | "guidelines" | "guardrails";
type TempItem = { id: string; text: string; included: boolean };

let tempCounter = 0;
const tempId = () => `temp-${Date.now()}-${tempCounter++}`;

// Playground tab: test chat + test setup. Everything here is for this session only.
export function Playground() {
  const { currentAssistant: assistant } = useCaptainAssistants();
  if (!assistant) return null;
  // key = new session when another assistant is picked
  return <Session key={assistant.id} assistant={assistant} />;
}

function Session({ assistant }: { assistant: Assistant }) {
  const { faqs, documents } = useCaptainKnowledge(assistant.id);
  const { scenarios } = useCaptainScenarios(assistant.id);
  const { ask, isAsking } = usePlaygroundAsk();
  const { tickets, customers } = useTickets();
  const [ticketId, setTicketId] = useState(""); // "" = no test customer
  const { saveScenario, addRules, addTextDocument } = useCaptainActions();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSetupOpen, setIsSetupOpen] = useState(true);
  const [flipped, setFlipped] = useState<string[]>([]); // saved items whose "include" was changed by hand
  const [temp, setTemp] = useState<Record<Kind, TempItem[]>>({ scenarios: [], guidelines: [], guardrails: [] });
  const [knowledge, setKnowledge] = useState("");

  const mine = <T extends { assistantId: string }>(list: T[]) => list.filter((x) => x.assistantId === assistant.id);
  const savedScenarios = mine(scenarios);

  // Saved items are included by default (scenarios only when enabled). Ticking flips that.
  const isIncluded = (id: string, byDefault: boolean) => byDefault !== flipped.includes(id);

  const items: Record<Kind, SetupItem[]> = {
    scenarios: [
      ...temp.scenarios.map((t) => ({ id: t.id, label: t.text, included: t.included, temporary: true })),
      ...savedScenarios.map((s) => ({ id: s.id, label: s.title, note: s.enabled ? undefined : "Disabled", included: isIncluded(s.id, s.enabled), temporary: false })),
    ],
    guidelines: [
      ...temp.guidelines.map((t) => ({ id: t.id, label: t.text, included: t.included, temporary: true })),
      ...assistant.guidelines.map((r) => ({ id: r.id, label: r.content, included: isIncluded(r.id, true), temporary: false })),
    ],
    guardrails: [
      ...temp.guardrails.map((t) => ({ id: t.id, label: t.text, included: t.included, temporary: true })),
      ...assistant.guardrails.map((r) => ({ id: r.id, label: r.content, included: isIncluded(r.id, true), temporary: false })),
    ],
  };

  // The test customers: the people of the latest tickets (their orders can be read by the AI's tools)
  const testCustomers = tickets.slice(0, 30).map((t) => ({ id: t.id, label: `#${t.number} · ${customers.find((c) => c.id === t.customerId)?.name ?? "Customer"}` }));

  // Asks the real AI. The test setup (included rules, scenarios, temporary knowledge) goes with the message.
  const send = async (text: string) => {
    const included = (kind: Kind) => items[kind].filter((i) => i.included);
    const history = messages.slice(-20).map((m) => ({ from: m.role === "user" ? ("customer" as const) : ("assistant" as const), text: m.text }));
    setMessages([...messages, { role: "user", text }]);
    const reply = await ask({
      assistantId: assistant.id,
      message: text,
      history,
      ticketId,
      scenarios: [
        ...savedScenarios.filter((s) => isIncluded(s.id, s.enabled)).map((s) => ({ title: s.title, description: s.description, instruction: s.instruction })),
        ...temp.scenarios.filter((t) => t.included).map((t) => ({ title: t.text.slice(0, 60), description: t.text, instruction: t.text })),
      ],
      guardrails: included("guardrails").map((i) => i.label),
      guidelines: included("guidelines").map((i) => i.label),
      knowledge,
    }).catch(() => null); // the error is shown by the hook
    if (reply) setMessages((all) => [...all, { role: "assistant", text: reply.text, run: reply.run }]);
  };

  // ----- test setup actions -----
  const toggle = (kind: Kind, id: string) => {
    if (temp[kind].some((t) => t.id === id)) {
      setTemp({ ...temp, [kind]: temp[kind].map((t) => (t.id === id ? { ...t, included: !t.included } : t)) });
    } else {
      setFlipped(flipped.includes(id) ? flipped.filter((x) => x !== id) : [...flipped, id]);
    }
  };
  const addTemporary = (kind: Kind, text: string) => setTemp({ ...temp, [kind]: [{ id: tempId(), text, included: true }, ...temp[kind]] });
  const removeTemporary = (kind: Kind, id: string) => setTemp({ ...temp, [kind]: temp[kind].filter((t) => t.id !== id) });
  const savePermanently = (kind: Kind, id: string) => {
    const item = temp[kind].find((t) => t.id === id);
    if (!item) return;
    if (kind === "scenarios") void saveScenario({ assistantId: assistant.id, title: item.text.slice(0, 60), description: item.text, instruction: item.text });
    else addRules(assistant.id, kind === "guardrails" ? "guardrail" : "guideline", [item.text]);
    removeTemporary(kind, id);
  };
  const reset = () => {
    setFlipped([]);
    setTemp({ scenarios: [], guidelines: [], guardrails: [] });
    setKnowledge("");
  };

  return (
    <div className="flex h-full min-h-0">
      <PlaygroundChat
        assistantName={assistant.name}
        messages={messages}
        onSend={send}
        isThinking={isAsking}
        testCustomers={testCustomers}
        ticketId={ticketId}
        onTicketChange={setTicketId}
        onClear={() => setMessages([])}
        isSetupOpen={isSetupOpen}
        onToggleSetup={() => setIsSetupOpen(!isSetupOpen)}
      />
      {isSetupOpen && (
        <TestSetupPanel
          items={items}
          knowledge={knowledge}
          documentCount={mine(documents).length}
          faqCount={mine(faqs).length}
          onToggle={toggle}
          onAddTemporary={addTemporary}
          onRemoveTemporary={removeTemporary}
          onSavePermanently={savePermanently}
          onKnowledgeChange={setKnowledge}
          onSaveKnowledge={() => {
            void addTextDocument({ assistantId: assistant.id, name: "Playground knowledge", content: knowledge.trim() });
            setKnowledge("");
          }}
          onReset={reset}
          onClose={() => setIsSetupOpen(false)}
        />
      )}
    </div>
  );
}
