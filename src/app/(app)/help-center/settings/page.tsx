import { PageShell } from "@/components/common/PageShell";
import { PortalPicker, PortalSettingsForm } from "@/features/help-center/components";

export default function PortalSettingsPage() {
  return (
    <PageShell icon="menu_book" section="Help Center" title="Settings" description="Name, address and look of this portal." actions={<PortalPicker />}>
      <PortalSettingsForm />
    </PageShell>
  );
}
