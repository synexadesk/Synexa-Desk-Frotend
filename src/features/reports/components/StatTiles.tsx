// A row of big numbers ("Open 12", "First response 18m"...)
export function StatTiles({ items }: { items: { label: string; value: string | number; note?: string }[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((s) => (
        <div key={s.label} className="p-3.5 rounded-xl bg-theme-card border border-theme-border-rim">
          <p className="text-[11.5px] text-theme-text-muted">{s.label}</p>
          <p className="text-[22px] font-bold text-theme-text-primary leading-tight tabular-nums">{s.value}</p>
          {s.note && <p className="text-[11px] text-theme-text-dim">{s.note}</p>}
        </div>
      ))}
    </div>
  );
}
