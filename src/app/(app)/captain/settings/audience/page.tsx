import { CaptainPage, SettingsTabs, AudienceForm } from "@/features/captain/components";

export default function AudienceSettingsPage() {
  return (
    <CaptainPage title="Settings" width="narrow">
      <SettingsTabs />
      <AudienceForm />
    </CaptainPage>
  );
}
