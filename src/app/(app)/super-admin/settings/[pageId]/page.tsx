import { SaSettingsForm } from "@/features/super-admin/components/SaSettings";

export default async function SuperAdminSettingsFormPage({ params }: { params: Promise<{ pageId: string }> }) {
  const { pageId } = await params;
  return <SaSettingsForm pageId={pageId} />;
}
