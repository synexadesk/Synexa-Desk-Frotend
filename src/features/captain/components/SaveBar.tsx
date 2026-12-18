import { Button } from "@/components/ui/button";

// "Update" button + "✓ Saved" text at the bottom of a settings form
export function SaveBar({ onSave, saved, disabled }: { onSave: () => void; saved: boolean; disabled?: boolean }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <Button onClick={onSave} disabled={disabled}>
        Update
      </Button>
      {saved && <span className="text-[12px] text-emerald-600 dark:text-emerald-400">✓ The assistant has been successfully updated</span>}
    </div>
  );
}
