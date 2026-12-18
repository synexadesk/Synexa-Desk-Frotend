import { SettingsPage, SecurityForm } from "@/features/settings/components";

export default function SecurityPage() {
  return (
    <SettingsPage title="Security" description="Sign-in security for your account.">
      <SecurityForm />
    </SettingsPage>
  );
}
