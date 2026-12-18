import { CaptainPage, SettingsTabs, SystemSettingsForm } from "@/features/captain/components";

export default function SystemSettingsPage() {
  return (
    <CaptainPage title="Settings" width="narrow">
      <SettingsTabs />
      <SystemSettingsForm />
    </CaptainPage>
  );
}
