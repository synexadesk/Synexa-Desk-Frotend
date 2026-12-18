"use client";

import { Button } from "@/components/ui/button";
import { useCaptainActions, useCaptainAssistants, useCaptainScenarios } from "../hooks/useCaptain";
import { EXAMPLE_SCENARIOS } from "../constants";
import { toolIdsFromInstruction } from "../lib/tools";

// Ready-made scenarios you can add with one click (hides the ones already added)
export function ExampleScenarios() {
  const { currentAssistantId } = useCaptainAssistants();
  const { scenarios } = useCaptainScenarios(currentAssistantId);
  const { saveScenario } = useCaptainActions();
  const unused = EXAMPLE_SCENARIOS.filter((e) => !scenarios.some((s) => s.title === e.title));
  if (unused.length === 0 || !currentAssistantId) return null;

  return (
    <div className="p-3 rounded-xl border border-dashed border-theme-border-rim space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold text-theme-text-primary">Example scenarios</p>
        <Button size="sm" variant="secondary" onClick={() => unused.forEach((e) => saveScenario({ assistantId: currentAssistantId, ...e }))}>
          Add all
        </Button>
      </div>
      <ul className="space-y-2">
        {unused.map((example) => (
          <li key={example.title} className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-medium text-theme-text-primary">{example.title}</p>
              <p className="text-[11.5px] text-theme-text-muted">{example.description}</p>
              <p className="text-[11px] text-theme-text-dim">Tools used : {toolIdsFromInstruction(example.instruction).map((t) => `@${t}`).join(", ")}</p>
            </div>
            <button type="button" onClick={() => saveScenario({ assistantId: currentAssistantId, ...example })} className="text-[11.5px] font-semibold text-theme-text-primary hover:underline cursor-pointer flex-shrink-0">
              Add this
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
