import { Button } from "@/components/ui/button";

interface ExampleRulesProps {
  title: string; // "Example guardrails"
  examples: string[]; // only the ones not added yet
  onAdd: (contents: string[]) => void;
}

// Ready-made examples you can add with one click ("Add this" / "Add all")
export function ExampleRules({ title, examples, onAdd }: ExampleRulesProps) {
  if (examples.length === 0) return null;

  return (
    <div className="p-3 rounded-xl border border-dashed border-theme-border-rim space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold text-theme-text-primary">{title}</p>
        <Button size="sm" variant="secondary" onClick={() => onAdd(examples)}>
          Add all
        </Button>
      </div>
      <ul className="space-y-1.5">
        {examples.map((example) => (
          <li key={example} className="flex items-start gap-3 text-[12px] text-theme-text-secondary">
            <span className="flex-1">{example}</span>
            <button type="button" onClick={() => onAdd([example])} className="text-[11.5px] font-semibold text-theme-text-primary hover:underline cursor-pointer flex-shrink-0">
              Add this
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
