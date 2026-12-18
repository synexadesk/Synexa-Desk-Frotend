// Heading + description + content, used to split Settings pages into sections
export function SettingsSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 py-1">
      <div>
        <h2 className="text-[14px] font-semibold text-theme-text-primary">{title}</h2>
        {description && <p className="text-[12px] text-theme-text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}
