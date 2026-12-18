import { CaptainPage, SettingsTabs, ScheduleForm } from "@/features/captain/components";

export default function ScheduleSettingsPage() {
  return (
    <CaptainPage title="Settings" width="narrow">
      <SettingsTabs />
      <ScheduleForm />
    </CaptainPage>
  );
}
