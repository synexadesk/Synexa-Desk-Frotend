import { PageShell } from "@/components/common/PageShell";
import { TaggedContacts } from "@/features/contacts/components";

export default function TaggedPage() {
  return (
    <PageShell icon="contacts" section="Contacts" title="Tagged with" description="Contacts by label." wide>
      <TaggedContacts />
    </PageShell>
  );
}
