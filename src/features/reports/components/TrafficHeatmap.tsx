const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, h) => h);
// One hue, light → dark (sequential): 5 steps of the chart blue
const STEPS = ["bg-[#2a78d6]/10", "bg-[#2a78d6]/30", "bg-[#2a78d6]/50", "bg-[#2a78d6]/75", "bg-[#2a78d6] dark:bg-[#3987e5]"];

// Tickets by hour and weekday (from GET /reports/overview). Hover a cell for its number.
// The backend counts Sunday as day 0; this grid starts on Monday.
export function TrafficHeatmap({ cells }: { cells: { weekday: number; hour: number; tickets: number }[] }) {
  const tickets = (row: number, hour: number) => cells.find((c) => c.weekday === (row + 1) % 7 && c.hour === hour)?.tickets ?? 0;
  const grid = DAYS.map((_, d) => HOURS.map((h) => tickets(d, h)));
  const max = Math.max(...grid.flat());

  return (
    <div className="space-y-2 overflow-x-auto">
      <div className="min-w-[560px] space-y-[2px]" role="img" aria-label="New tickets by weekday and hour">
        {DAYS.map((day, d) => (
          <div key={day} className="grid grid-cols-[36px_repeat(24,1fr)] gap-[2px] items-center">
            <span className="text-[10.5px] text-theme-text-muted">{day}</span>
            {HOURS.map((h) => {
              const v = grid[d][h];
              return <div key={h} tabIndex={0} title={`${day} ${String(h).padStart(2, "0")}:00 · ${v} tickets`} className={`h-4 rounded-[3px] ${STEPS[Math.min(4, Math.floor((v / (max + 1)) * 5))]} focus:outline focus:outline-2 focus:outline-zinc-400`} />;
            })}
          </div>
        ))}
        <div className="grid grid-cols-[36px_repeat(24,1fr)] gap-[2px]">
          <span />
          {HOURS.map((h) => (
            <span key={h} className="text-[9.5px] text-center text-theme-text-dim">
              {h % 3 === 0 ? h : ""}
            </span>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1 text-[10.5px] text-theme-text-muted">
        Fewer
        {STEPS.map((s) => (
          <span key={s} className={`w-4 h-3 rounded-[3px] ${s}`} />
        ))}
        More
      </div>
    </div>
  );
}
