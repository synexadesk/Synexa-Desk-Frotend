import { SaAccountDetail } from "@/features/super-admin/components/SaAccountDetail";

export default async function SuperAdminAccountPage({ params }: { params: Promise<{ accountId: string }> }) {
  const { accountId } = await params;
  return <SaAccountDetail accountId={accountId} />;
}
