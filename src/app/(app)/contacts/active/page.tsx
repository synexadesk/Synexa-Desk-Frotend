import { PageShell } from "@/components/common/PageShell";
import { ActiveContacts } from "@/features/contacts/components";

export default function ActiveContactsPage() {
  return (
    <PageShell icon="contacts" section="Contacts" title="Active" description="Shoppers on your store right now." wide>
      <ActiveContacts />
    </PageShell>
  );
}
