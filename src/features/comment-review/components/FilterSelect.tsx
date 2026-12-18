import { Select } from "@/components/ui/select";

interface FilterSelectProps {
  label: string;
  value: string; // "" means "All"
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

// One dropdown in the horizontal filter bar, e.g. "Platform: All ▾"
export function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className={`h-8 text-[11.5px] max-w-[200px] ${value ? "border-zinc-500 dark:border-zinc-400 font-semibold" : ""}`}
    >
      <option value="">{label}: All</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
