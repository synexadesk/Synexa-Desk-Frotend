import { SettingsPage, SlaList } from "@/features/settings/components";

export default function SlaPage() {
  return (
    <SettingsPage
      title="SLA"
      description="Service level agreements: how fast tickets must be answered and resolved."
    >
      <SlaList />
    </SettingsPage>
  );
}
