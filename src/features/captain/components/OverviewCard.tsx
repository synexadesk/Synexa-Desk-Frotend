// White box with a title, used for each block on the Overview page
export function OverviewCard({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-theme-text-primary">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}
