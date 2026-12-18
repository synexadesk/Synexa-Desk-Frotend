// Shown when a Settings list has nothing in it yet
export function EmptyList({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="text-center py-14 rounded-xl border border-dashed border-theme-border-rim">
      <span className="material-symbols-outlined text-[32px] text-theme-text-dim">{icon}</span>
      <p className="mt-2 text-[14px] font-semibold text-theme-text-primary">{title}</p>
      <p className="mx-auto max-w-md text-[12px] text-theme-text-muted">{text}</p>
    </div>
  );
}
