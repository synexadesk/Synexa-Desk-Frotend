import { SettingsPage, CannedResponseList } from "@/features/settings/components";

export default function CannedResponsesPage() {
  return (
    <SettingsPage
      title="Canned responses"
      description="Saved replies. Type / and the short code in the reply box to insert one."
    >
      <CannedResponseList />
    </SettingsPage>
  );
}
