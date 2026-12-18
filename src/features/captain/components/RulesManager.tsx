"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { EXAMPLE_GUARDRAILS, EXAMPLE_GUIDELINES } from "../constants";
import { SettingsSection } from "./SettingsSection";
import { ExampleRules } from "./ExampleRules";
import { RuleCard } from "./RuleCard";
import { BulkSelectBar } from "./BulkSelectBar";
import { SearchInput } from "@/components/common/SearchInput";

const TEXT = {
  guardrails: {
    title: "Guardrails",
    description: "Keeps things on track—only the kinds of questions you want your assistant to answer, nothing off-limits or off-topic.",
    examplesTitle: "Example guardrails",
    placeholder: "Type in another guardrail...",
    empty: "No guardrails found. Create or add examples to begin.",
    searchEmpty: "No guardrails found for this search.",
    examples: EXAMPLE_GUARDRAILS,
  },
  guidelines: {
    title: "Response Guidelines",
    description: "The vibe and structure of your assistant's replies—clear and friendly? Short and snappy? Detailed and formal?",
    examplesTitle: "Example response guidelines",
    placeholder: "Type in another response guideline...",
    empty: "No response guidelines found. Create or add examples to begin.",
    searchEmpty: "No response guidelines found for this search.",
    examples: EXAMPLE_GUIDELINES,
  },
};

// Settings → Guardrails and Settings → Response guidelines (same screen, different list)
export function RulesManager({ kind }: { kind: "guardrails" | "guidelines" }) {
  const { currentAssistant: assistant } = useCaptainAssistants();
  const { addRules, updateRule, deleteRules } = useCaptainActions();
  const [newRule, setNewRule] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  if (!assistant) return null;

  const apiKind = kind === "guardrails" ? "guardrail" : "guideline";
  const text = TEXT[kind];
  const rules = assistant[kind];
  const shown = rules.filter((r) => r.content.toLowerCase().includes(search.trim().toLowerCase()));
  const unusedExamples = text.examples.filter((e) => !rules.some((r) => r.content === e));
  const selectedHere = selected.filter((id) => rules.some((r) => r.id === id));

  const add = () => {
    if (!newRule.trim()) return;
    addRules(assistant.id, apiKind, [newRule.trim()]);
    setNewRule("");
  };

  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <SettingsSection title={text.title} description={text.description}>
      <ExampleRules title={text.examplesTitle} examples={unusedExamples} onAdd={(contents) => addRules(assistant.id, apiKind, contents)} />

      {/* Add a new one */}
      <div className="flex gap-2">
        <input
          value={newRule}
          onChange={(e) => setNewRule(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder={text.placeholder}
          aria-label={text.placeholder}
          className="flex-1 h-9 px-3 rounded-lg bg-theme-card text-[12.5px] text-theme-text-primary placeholder:text-theme-text-dim border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
        />
        <Button onClick={add} disabled={!newRule.trim()}>
          Add and save (↵)
        </Button>
      </div>

      {/* Search or bulk bar */}
      {selectedHere.length > 0 ? (
        <BulkSelectBar
          total={shown.length}
          selected={selectedHere.length}
          onSelectAll={() => setSelected(shown.map((r) => r.id))}
          onUnselectAll={() => setSelected([])}
        >
          <Button
            size="sm"
            variant="danger"
            icon="delete"
            onClick={() => {
              deleteRules(assistant.id, selectedHere);
              setSelected([]);
            }}
          >
            Delete
          </Button>
        </BulkSelectBar>
      ) : (
        rules.length > 0 && <SearchInput value={search} onChange={setSearch} />
      )}

      {/* List */}
      {shown.length === 0 ? (
        <p className="py-6 text-center text-[12px] text-theme-text-dim">{rules.length === 0 ? text.empty : text.searchEmpty}</p>
      ) : (
        <ul className="space-y-2">
          {shown.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              isSelected={selectedHere.includes(rule.id)}
              showCheckbox={selectedHere.length > 0}
              onToggleSelect={() => toggle(rule.id)}
              onSave={(content) => updateRule(assistant.id, rule.id, content)}
              onDelete={() => deleteRules(assistant.id, [rule.id])}
            />
          ))}
        </ul>
      )}
    </SettingsSection>
  );
}
