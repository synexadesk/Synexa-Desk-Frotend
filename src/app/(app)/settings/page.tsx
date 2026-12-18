import { SettingsPage, AccountSettingsForm } from "@/features/settings/components";

export default function AccountSettingsPage() {
  return (
    <SettingsPage
      title="Account settings"
      description="General settings for your OmniDesk account."
    >
      <AccountSettingsForm />
    </SettingsPage>
  );
}
