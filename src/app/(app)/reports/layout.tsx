import { AccessGate } from "@/components/layout/AccessGate";

// Only people who may open Reports see these pages (see canOpen in AuthProvider)
export default function ReportsLayout({ children }: { children: React.ReactNode }) {
  return <AccessGate area="reports">{children}</AccessGate>;
}
