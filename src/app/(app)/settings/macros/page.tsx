import { SettingsPage, MacroList } from "@/features/settings/components";

export default function MacrosPage() {
  return (
    <SettingsPage
      title="Macros"
      description="Saved sets of actions agents can run on a ticket with one click."
    >
      <MacroList />
    </SettingsPage>
  );
}
