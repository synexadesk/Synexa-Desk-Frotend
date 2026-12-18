import { SettingsPage, TeamList } from "@/features/settings/components";

export default function TeamsPage() {
  return (
    <SettingsPage
      title="Teams"
      description="Group agents so tickets can be assigned to a whole team."
    >
      <TeamList />
    </SettingsPage>
  );
}
