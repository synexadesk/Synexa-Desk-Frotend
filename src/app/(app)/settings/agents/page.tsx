import { SettingsPage, AgentList } from "@/features/settings/components";

export default function AgentsPage() {
  return (
    <SettingsPage
      title="Agents"
      description="People who can log in and reply to customers."
    >
      <AgentList />
    </SettingsPage>
  );
}
