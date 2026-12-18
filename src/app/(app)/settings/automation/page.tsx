import { SettingsPage, AutomationList } from "@/features/settings/components";

export default function AutomationPage() {
  return (
    <SettingsPage
      title="Automation"
      description="Rules that act on tickets automatically: when something happens, check conditions, then run actions."
    >
      <AutomationList />
    </SettingsPage>
  );
}
