import { PageShell } from "@/components/common/PageShell";
import { PortalPicker, LocaleList } from "@/features/help-center/components";

export default function LocalesPage() {
  return (
    <PageShell icon="menu_book" section="Help Center" title="Locales" description="The languages of this portal." actions={<PortalPicker />}>
      <LocaleList />
    </PageShell>
  );
}
