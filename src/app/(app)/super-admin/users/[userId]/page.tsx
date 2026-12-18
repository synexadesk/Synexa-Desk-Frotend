import { SaUserDetail } from "@/features/super-admin/components/SaUserDetail";

export default async function SuperAdminUserPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  return <SaUserDetail userId={userId} />;
}
