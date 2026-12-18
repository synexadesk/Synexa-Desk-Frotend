// A thin bar split into parts, with a list underneath that gives each part's number.
// Colors come from the dataviz palette (checked with its validator for light + dark).
export const CHART_COLORS = {
  blue: "bg-[#2a78d6] dark:bg-[#3987e5]",
  orange: "bg-[#eb6834] dark:bg-[#d95926]",
  aqua: "bg-[#1baf7a] dark:bg-[#199e70]",
};

export function SplitBar({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = Math.max(1, parts.reduce((sum, p) => sum + p.value, 0));

  return (
    <div className="space-y-2">
      <div className="flex gap-[2px] h-2" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")}>
        {parts.map((part) =>
          part.value > 0 ? (
            <div key={part.label} title={`${part.label}: ${part.value}`} className={`h-full rounded-full ${part.color}`} style={{ width: `${(part.value / total) * 100}%` }} />
          ) : null
        )}
      </div>
      <ul className="space-y-1">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2 text-[12px]">
            <span className={`w-2.5 h-2.5 rounded-sm ${part.color}`} />
            <span className="text-theme-text-secondary">{part.label}</span>
            <span className="ml-auto font-semibold text-theme-text-primary tabular-nums">{part.value}</span>
            <span className="w-10 text-right text-theme-text-muted tabular-nums">{Math.round((part.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
