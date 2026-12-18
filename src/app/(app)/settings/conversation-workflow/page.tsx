import { SettingsPage, ConversationWorkflowForm } from "@/features/settings/components";

export default function ConversationWorkflowPage() {
  return (
    <SettingsPage title="Conversation workflow" description="Rules for solving tickets.">
      <ConversationWorkflowForm />
    </SettingsPage>
  );
}
