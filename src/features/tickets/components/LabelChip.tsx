// A label: a small square in the label's colour, then its name (the colour comes from Settings → Labels)
export function LabelChip({ title, color }: { title: string; color?: string }) {
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-theme-border-rim bg-theme-card text-[10.5px] text-theme-text-secondary max-w-full">
      <span className="w-2 h-2 rounded-[2px] flex-shrink-0" style={{ background: color ?? "#94a3b8" }} />
      <span className="truncate">{title}</span>
    </span>
  );
}
