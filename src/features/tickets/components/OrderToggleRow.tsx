import { Switch } from "@/components/ui/switch";

// "Label + small help text" on the left, an on / off switch on the right (used in the order dialogs)
export function OrderToggleRow({ label, help, checked, onChange }: { label: string; help?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-[12px] font-medium text-theme-text-primary">{label}</p>
        {help && <p className="text-[11px] text-theme-text-muted">{help}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} label={label} />
    </div>
  );
}
