import { CaptainPage, SettingsTabs, RulesManager } from "@/features/captain/components";

export default function GuidelinesPage() {
  return (
    <CaptainPage title="Settings" width="narrow">
      <SettingsTabs />
      <RulesManager kind="guidelines" />
    </CaptainPage>
  );
}
