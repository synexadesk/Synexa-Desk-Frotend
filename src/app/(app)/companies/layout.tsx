import { AccessGate } from "@/components/layout/AccessGate";

// Companies come from the contacts data: the same people as Contacts may open them (see canOpen in AuthProvider)
export default function CompaniesLayout({ children }: { children: React.ReactNode }) {
  return <AccessGate area="contacts">{children}</AccessGate>;
}
