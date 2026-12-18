"use client";

import { useState } from "react";
import type { Scenario } from "@/types";
import { Button } from "@/components/ui/button";
import { useCaptainActions, useCaptainAssistants, useCaptainScenarios } from "../hooks/useCaptain";
import { SearchInput } from "@/components/common/SearchInput";
import { BulkSelectBar } from "./BulkSelectBar";
import { ScenarioCard } from "./ScenarioCard";
import { ScenarioDialog } from "./ScenarioDialog";
import { ExampleScenarios } from "./ExampleScenarios";

// Scenarios tab: description, examples, search, list with bulk delete
export function ScenarioList() {
  const { currentAssistantId } = useCaptainAssistants();
  const { scenarios, isLoading } = useCaptainScenarios(currentAssistantId);
  const { deleteScenarios } = useCaptainActions();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<Scenario | null>(null);

  const query = search.trim().toLowerCase();
  const mine = scenarios;
  const shown = mine.filter((s) => !query || `${s.title} ${s.description} ${s.instruction}`.toLowerCase().includes(query));
  const selectedHere = selected.filter((id) => shown.some((s) => s.id === id));

  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <p className="flex-1 text-[12.5px] text-theme-text-muted">
          Give your assistant some context—like &ldquo;what to do when a user is stuck,&rdquo; or &ldquo;how to act during a refund request.&rdquo;
        </p>
        <Button icon="add" onClick={() => setIsCreating(true)}>
          Add a scenario
        </Button>
      </div>

      <ExampleScenarios />

      {selectedHere.length > 0 ? (
        <BulkSelectBar total={shown.length} selected={selectedHere.length} onSelectAll={() => setSelected(shown.map((s) => s.id))} onUnselectAll={() => setSelected([])}>
          <Button
            size="sm"
            variant="danger"
            icon="delete"
            onClick={() => {
              if (currentAssistantId) deleteScenarios(currentAssistantId, selectedHere);
              setSelected([]);
            }}
          >
            Delete
          </Button>
        </BulkSelectBar>
      ) : (
        mine.length > 0 && <SearchInput value={search} onChange={setSearch} />
      )}

      {isLoading ? (
        <p className="py-8 text-center text-[12px] text-theme-text-dim">Loading scenarios...</p>
      ) : shown.length === 0 ? (
        <p className="py-8 text-center text-[12px] text-theme-text-dim">
          {mine.length === 0 ? "No scenarios found. Create or add examples to begin." : "No scenarios found for this search."}
        </p>
      ) : (
        <ul className="space-y-2">
          {shown.map((scenario) => (
            <ScenarioCard
              key={scenario.id}
              scenario={scenario}
              isSelected={selectedHere.includes(scenario.id)}
              showCheckbox={selectedHere.length > 0}
              onToggleSelect={() => toggle(scenario.id)}
              onEdit={() => setEditing(scenario)}
              onDelete={() => currentAssistantId && deleteScenarios(currentAssistantId, [scenario.id])}
            />
          ))}
        </ul>
      )}

      <ScenarioDialog open={isCreating} onClose={() => setIsCreating(false)} />
      {editing && <ScenarioDialog key={editing.id} scenario={editing} open onClose={() => setEditing(null)} />}
    </div>
  );
}
