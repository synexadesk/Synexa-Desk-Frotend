import { SettingsPage, InboxDetail } from "@/features/settings/components";

export default async function InboxSettingsPage({ params }: { params: Promise<{ inboxId: string }> }) {
  const { inboxId } = await params;
  return (
    <SettingsPage title="Inboxes" description="Change how this inbox works.">
      <InboxDetail inboxId={inboxId} />
    </SettingsPage>
  );
}
