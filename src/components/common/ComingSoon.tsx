// A section that is not ready yet (e.g. Campaigns, Calls, Help Center)
export function ComingSoon({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-center p-8">
      <div className="w-14 h-14 rounded-2xl bg-theme-card border border-theme-border-rim flex items-center justify-center">
        <span className="material-symbols-outlined text-[28px] text-theme-text-muted">{icon}</span>
      </div>
      <h1 className="mt-4 text-[18px] font-bold text-theme-text-primary">{title}</h1>
      <p className="mt-1 max-w-sm text-[12.5px] text-theme-text-muted">{text}</p>
      <span className="mt-4 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
        Coming soon
      </span>
    </div>
  );
}
