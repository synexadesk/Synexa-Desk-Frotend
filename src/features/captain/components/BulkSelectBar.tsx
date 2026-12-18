// Shown when you tick items: "Select all (8) · 3 selected · [actions]"
interface BulkSelectBarProps {
  total: number;
  selected: number;
  onSelectAll: () => void;
  onUnselectAll: () => void;
  children: React.ReactNode; // action buttons, e.g. Delete
}

export function BulkSelectBar({ total, selected, onSelectAll, onUnselectAll, children }: BulkSelectBarProps) {
  const allSelected = selected === total;

  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-theme-card border border-theme-border-rim">
      <label className="flex items-center gap-2 text-[12px] font-medium text-theme-text-primary cursor-pointer">
        <input type="checkbox" checked={allSelected} onChange={allSelected ? onUnselectAll : onSelectAll} />
        {allSelected ? `Unselect all (${total})` : `Select all (${total})`}
      </label>
      <span className="text-[12px] text-theme-text-muted">
        {selected} {selected === 1 ? "item" : "items"} selected
      </span>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}
