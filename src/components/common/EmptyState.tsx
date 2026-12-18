interface EmptyStateProps {
  message?: string;
  title?: string;
  icon?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ message, title, icon = "inbox", action, className = "" }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-theme-subtle border border-theme-border-subtle flex items-center justify-center mb-3">
        <span className="material-symbols-outlined text-[20px] text-theme-text-dim">{icon}</span>
      </div>
      {title && <p className="text-[13px] font-semibold text-theme-text-primary">{title}</p>}
      <p className="mt-1 text-[12px] text-theme-text-muted max-w-xs">{message || "No data available"}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
