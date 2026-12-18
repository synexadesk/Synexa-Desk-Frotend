import { SettingsPage, AgentAssignmentList } from "@/features/settings/components";

export default function AgentAssignmentPage() {
  return (
    <SettingsPage title="Agent assignment" description="Decide which agent gets each new ticket: take turns or least busy first, with a limit per agent.">
      <AgentAssignmentList />
    </SettingsPage>
  );
}
