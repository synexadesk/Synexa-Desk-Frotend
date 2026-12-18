import { PageShell } from "@/components/common/PageShell";
import { ContactDetail } from "@/features/contacts/components";

export default async function ContactPage({ params }: { params: Promise<{ contactId: string }> }) {
  const { contactId } = await params;
  return (
    <PageShell icon="contacts" section="Contacts" title="Contact" wide>
      <ContactDetail contactId={contactId} />
    </PageShell>
  );
}
