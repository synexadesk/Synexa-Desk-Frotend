import { CaptainPage, SettingsTabs, BasicSettingsForm, DeleteAssistantSection } from "@/features/captain/components";

export default function BasicSettingsPage() {
  return (
    <CaptainPage title="Settings" width="narrow">
      <SettingsTabs />
      <BasicSettingsForm />
      <DeleteAssistantSection />
    </CaptainPage>
  );
}
