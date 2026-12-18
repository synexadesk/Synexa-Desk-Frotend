import { PageShell } from "@/components/common/PageShell";
import { ContactSegments } from "@/features/contacts/components";

export default function SegmentsPage() {
  return (
    <PageShell icon="contacts" section="Contacts" title="Segments" description="Saved contact filters." wide>
      <ContactSegments />
    </PageShell>
  );
}
