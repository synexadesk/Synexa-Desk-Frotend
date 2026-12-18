// A titled block on the Rules / Status Guide / Analytics pages
export function PageSection({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5">
      <div>
        <h2 className="text-[14px] font-semibold text-theme-text-primary">{title}</h2>
        {subtitle && <p className="text-[11.5px] text-theme-text-muted">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
