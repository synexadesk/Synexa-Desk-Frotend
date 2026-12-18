import { SuperAdminShell } from "@/features/super-admin/components/SuperAdminShell";

// Every Super Admin page: the Super Admin sidebar + only for super admins
export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return <SuperAdminShell>{children}</SuperAdminShell>;
}
