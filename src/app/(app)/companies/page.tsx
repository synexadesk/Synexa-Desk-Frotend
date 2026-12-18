import { PageShell } from "@/components/common/PageShell";
import { CompaniesList } from "@/features/contacts/components";

export default function CompaniesPage() {
  return (
    <PageShell icon="domain" section="Companies" title="All companies" description="Contacts grouped by company (company name or work email)." wide>
      <CompaniesList />
    </PageShell>
  );
}
