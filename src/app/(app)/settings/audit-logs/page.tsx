import { SettingsPage, AuditLogTable } from "@/features/settings/components";

export default function AuditLogsPage() {
  return (
    <SettingsPage
      title="Audit logs"
      description="A record of who changed what in Settings."
    >
      <AuditLogTable />
    </SettingsPage>
  );
}
