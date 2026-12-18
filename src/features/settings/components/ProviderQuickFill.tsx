import { EMAIL_PROVIDERS } from "../emailServer";

type Provider = (typeof EMAIL_PROVIDERS)[number];

// "Quick fill: Gmail · Outlook · Zoho · Yahoo" buttons above the IMAP / SMTP fields
export function ProviderQuickFill({ onPick, picked }: { onPick: (provider: Provider) => void; picked?: Provider }) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11.5px] text-theme-text-muted mr-1">Quick fill:</span>
        {EMAIL_PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p)}
            className={`h-6 px-2 rounded-md border text-[11.5px] cursor-pointer ${
              picked?.id === p.id ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected font-semibold text-theme-text-primary" : "border-theme-border-rim text-theme-text-secondary hover:bg-theme-subtle"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      {picked && <p className="text-[11px] text-amber-700 dark:text-amber-300">Tip: {picked.tip}</p>}
    </div>
  );
}
