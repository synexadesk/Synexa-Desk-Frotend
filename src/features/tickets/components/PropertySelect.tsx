import { Select } from "@/components/ui/select";

interface PropertySelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

// One "Label  [dropdown]" row in the ticket properties panel
export function PropertySelect({ label, value, options, onChange }: PropertySelectProps) {
  return (
    <label className="flex items-center justify-between gap-2">
      <span className="text-[11px] text-theme-text-muted">{label}</span>
      <Select value={value} onChange={(e) => onChange(e.target.value)} className="w-36 h-7 text-[11.5px]">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
