import { Button } from "@/components/ui/button";

// "Update" button + "✓ Saved" text at the bottom of a settings form
export function SaveRow({ onSave, saved, disabled, label = "Update" }: { onSave: () => void; saved: boolean; disabled?: boolean; label?: string }) {
  return (
    <div className="flex items-center gap-3">
      <Button icon="save" onClick={onSave} disabled={disabled}>
        {label}
      </Button>
      {saved && <span className="text-[12px] text-emerald-600 dark:text-emerald-400">✓ Saved</span>}
    </div>
  );
}
