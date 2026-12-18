import { SettingsPage, CustomRoleList } from "@/features/settings/components";

export default function CustomRolesPage() {
  return (
    <SettingsPage title="Custom roles" description="Roles between Agent and Administrator, with only the permissions you choose.">
      <CustomRoleList />
    </SettingsPage>
  );
}
