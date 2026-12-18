// White box with a heading, used to group fields on Settings pages
export function SettingsCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-3">
      <div>
        <h2 className="text-[13.5px] font-semibold text-theme-text-primary">{title}</h2>
        {description && <p className="text-[11.5px] text-theme-text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}
