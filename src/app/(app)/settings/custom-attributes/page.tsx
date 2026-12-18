import { SettingsPage, AttributeList } from "@/features/settings/components";

export default function CustomAttributesPage() {
  return (
    <SettingsPage
      title="Custom attributes"
      description="Extra fields you can fill in on contacts and tickets."
    >
      <AttributeList />
    </SettingsPage>
  );
}
