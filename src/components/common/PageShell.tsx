// Layout of a full page: title bar ("icon Section / Title" + optional buttons), then a scrolling body
interface PageShellProps {
  icon: string;
  section: string;
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  wide?: boolean; // tables and reports use the full width
  children: React.ReactNode;
}

export function PageShell({ icon, section, title, description, actions, wide, children }: PageShellProps) {
  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center gap-2 px-4 h-12 border-b border-theme-border-subtle bg-theme-panel flex-shrink-0">
        <span className="material-symbols-outlined text-[18px] text-theme-text-muted">{icon}</span>
        {title ? (
          <>
            <span className="text-[13.5px] text-theme-text-muted">{section}</span>
            <span className="text-theme-text-dim">/</span>
            <h1 className="text-[13.5px] font-semibold text-theme-text-primary">{title}</h1>
          </>
        ) : (
          <h1 className="text-[13.5px] font-semibold text-theme-text-primary">{section}</h1>
        )}
        {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className={`${wide ? "max-w-6xl" : "max-w-4xl"} mx-auto p-5 space-y-4`}>
          {description && <p className="text-[12.5px] text-theme-text-muted">{description}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}
