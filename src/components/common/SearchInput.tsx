// Small search box used in page headers
export function SearchInput({ value, onChange, placeholder = "Search..." }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[15px] text-theme-text-dim pointer-events-none">search</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 w-52 pl-7 pr-2 rounded-lg bg-theme-card text-[12px] text-theme-text-primary placeholder:text-theme-text-dim border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
      />
    </div>
  );
}
