import { SettingsPage, InboxList } from "@/features/settings/components";

export default function InboxesPage() {
  return (
    <SettingsPage
      title="Inboxes"
      description="The channels customers use to reach you. Open an inbox to change its settings."
    >
      <InboxList />
    </SettingsPage>
  );
}
