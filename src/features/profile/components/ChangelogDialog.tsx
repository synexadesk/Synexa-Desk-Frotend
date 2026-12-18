import { Dialog } from "@/components/ui/dialog";

// "Changelog": what's new in OmniDesk
const UPDATES = [
  { title: "Settings like Chatwoot", text: "Agents, teams, inboxes, labels, automation, macros, canned responses, integrations, SLA and audit logs." },
  { title: "Captain AI assistant", text: "Overview, FAQs with suggestions, documents, scenarios with tools, playground, inboxes and assistant settings." },
  { title: "Comments section", text: "Instagram, Facebook and TikTok comments with filters, AI handling and rules." },
  { title: "Tickets", text: "Every conversation is now a ticket with status, priority, SLA timer, channel and view filters." },
];

export function ChangelogDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open onClose={onClose} title="What's new in OmniDesk">
      <ol className="space-y-3">
        {UPDATES.map((u) => (
          <li key={u.title} className="flex gap-3">
            <span className="mt-1 w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
            <div>
              <p className="text-[12.5px] font-semibold text-theme-text-primary">{u.title}</p>
              <p className="text-[12px] text-theme-text-muted">{u.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Dialog>
  );
}
