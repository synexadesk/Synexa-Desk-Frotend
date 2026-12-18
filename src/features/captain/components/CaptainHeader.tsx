import { AssistantSwitcher } from "./AssistantSwitcher";

// Header on every Captain page: [assistant switcher] / Page title ........ [buttons on the right]
export function CaptainHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-2 px-4 h-12 border-b border-theme-border-subtle bg-theme-panel flex-shrink-0">
      <AssistantSwitcher />
      <span className="text-theme-text-dim">/</span>
      <h1 className="text-[13.5px] font-semibold text-theme-text-primary">{title}</h1>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </header>
  );
}
