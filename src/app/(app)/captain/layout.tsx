import { AccessGate } from "@/components/layout/AccessGate";

// Only people who may open Captain see these pages (see canOpen in AuthProvider)
export default function CaptainLayout({ children }: { children: React.ReactNode }) {
  return <AccessGate area="captain">{children}</AccessGate>;
}
