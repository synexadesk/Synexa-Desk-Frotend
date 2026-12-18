interface ErrorStateProps {
  error?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ error, onRetry, className = "" }: ErrorStateProps) {
  return (
    <div role="alert" className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-3">
        <span className="material-symbols-outlined text-[20px] text-rose-500">error</span>
      </div>
      <p className="text-[13px] font-semibold text-theme-text-primary">Something went wrong</p>
      <p className="mt-1 text-[12px] text-theme-text-muted max-w-xs">{error || "Please try again."}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 h-7 px-3 rounded-lg text-[11.5px] font-semibold bg-theme-card border border-theme-border-rim text-theme-text-primary hover:bg-theme-subtle transition-colors cursor-pointer"
        >
          Try again
        </button>
      )}
    </div>
  );
}
