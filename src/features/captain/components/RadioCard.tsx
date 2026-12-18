// A big clickable option with a title + description (used in Settings)
interface RadioCardProps {
  label: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}

export function RadioCard({ label, description, selected, onSelect }: RadioCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left cursor-pointer ${
        selected ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected" : "border-theme-border-rim bg-theme-card hover:bg-theme-subtle"
      }`}
    >
      <span className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected ? "border-zinc-900 dark:border-zinc-100" : "border-theme-border-rim"}`}>
        {selected && <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-100" />}
      </span>
      <span>
        <span className="block text-[12.5px] font-semibold text-theme-text-primary">{label}</span>
        <span className="block text-[11.5px] text-theme-text-muted">{description}</span>
      </span>
    </button>
  );
}
