// Horizontal bars, biggest first, one color. Each bar shows its number at the end.
export function RankedBars({ rows }: { rows: { label: string; value: number }[] }) {
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  const max = Math.max(1, ...sorted.map((r) => r.value));

  if (sorted.length === 0) return <p className="text-[11.5px] text-theme-text-dim">No data yet.</p>;

  return (
    <div className="space-y-2">
      {sorted.map((row) => (
        <div
          key={row.label}
          tabIndex={0}
          title={`${row.label}: ${row.value}`}
          className="group grid grid-cols-[9rem_1fr] items-center gap-3 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
        >
          <span className="text-[11.5px] text-theme-text-secondary truncate">{row.label}</span>
          <div className="flex items-center gap-2 min-w-0">
            {/* bar: square at the start, 4px round at the end */}
            <div
              className="h-3 rounded-r-[4px] bg-[#2a78d6] dark:bg-[#3987e5] group-hover:opacity-80 group-focus:opacity-80"
              style={{ width: `${(row.value / max) * 85}%`, minWidth: row.value > 0 ? 3 : 0 }}
            />
            <span className="text-[11.5px] font-semibold text-theme-text-primary tabular-nums">{row.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
