// What to turn on in the Meta (Facebook) developer app so comments reach OmniDesk
const STEPS = [
  { title: "Webhook fields", items: ["Page → feed (Facebook post comments)", "Instagram → comments", "Instagram → mentions"] },
  { title: "Permissions (App Review)", items: ["pages_read_engagement", "pages_manage_engagement (reply, hide, delete)", "pages_read_user_content", "instagram_basic", "instagram_manage_comments"] },
];

export function MetaSetupNotes() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {STEPS.map((s) => (
        <div key={s.title} className="p-4 rounded-xl bg-theme-card border border-theme-border-rim">
          <p className="text-[12.5px] font-semibold text-theme-text-primary mb-2">{s.title}</p>
          <ul className="space-y-1">
            {s.items.map((i) => (
              <li key={i} className="flex gap-2 text-[12px] text-theme-text-secondary">
                <span className="material-symbols-outlined text-[15px] text-emerald-500">check_circle</span>
                <span className="font-mono text-[11.5px]">{i}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
