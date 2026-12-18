// White box with a title, used around every Analytics chart
export function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-3">
      <div>
        <h3 className="text-[13px] font-semibold text-theme-text-primary">{title}</h3>
        {subtitle && <p className="text-[11px] text-theme-text-muted">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
