// A small group of selectable cards (title + one line of help), used in Settings dialogs
interface RadioChoiceProps<T extends string> {
  label: string;
  options: readonly { id: T; title: string; text: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function RadioChoice<T extends string>({ label, options, value, onChange }: RadioChoiceProps<T>) {
  return (
    <div className="space-y-1">
      <p className="text-[12px] font-medium text-theme-text-primary">{label}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={`p-2.5 rounded-lg border text-left cursor-pointer ${value === o.id ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected" : "border-theme-border-rim hover:bg-theme-subtle"}`}
          >
            <span className="block text-[12.5px] font-semibold text-theme-text-primary">{o.title}</span>
            <span className="block text-[11.5px] text-theme-text-muted">{o.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
