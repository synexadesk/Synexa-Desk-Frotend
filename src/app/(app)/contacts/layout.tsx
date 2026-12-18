import { AccessGate } from "@/components/layout/AccessGate";

// Only people who may open Contacts see these pages (see canOpen in AuthProvider)
export default function ContactsLayout({ children }: { children: React.ReactNode }) {
  return <AccessGate area="contacts">{children}</AccessGate>;
}
