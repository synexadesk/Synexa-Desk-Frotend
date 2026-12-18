import { ImpersonationLinkPage } from "@/features/auth/components/ImpersonationLinkPage";

// The link a Super Admin makes (Users → Make a login link): /impersonate?token=…
export default async function ImpersonatePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return <ImpersonationLinkPage token={token} />;
}
