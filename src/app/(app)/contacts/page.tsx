import { PageShell } from "@/components/common/PageShell";
import { AllContacts } from "@/features/contacts/components";

export default function ContactsPage() {
  return (
    <PageShell icon="contacts" section="Contacts" title="All contacts" description="Everyone who has written to you or was imported." wide>
      <AllContacts />
    </PageShell>
  );
}
