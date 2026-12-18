import { SettingsPage, LabelList } from "@/features/settings/components";

export default function LabelsPage() {
  return (
    <SettingsPage
      title="Labels"
      description="Tags you add to tickets to sort and find them."
    >
      <LabelList />
    </SettingsPage>
  );
}
