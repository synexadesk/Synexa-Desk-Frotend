import { SettingsPage, AppConnections, WebhookSection, DashboardAppSection } from "@/features/settings/components";

export default function IntegrationsPage() {
  return (
    <SettingsPage
      title="Integrations"
      description="Connect OmniDesk with other apps and your own systems."
    >
      <AppConnections />
      <WebhookSection />
      <DashboardAppSection />
    </SettingsPage>
  );
}
