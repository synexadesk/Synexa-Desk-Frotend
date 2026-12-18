import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { AcceptInviteForm } from "@/features/auth/components/AcceptInviteForm";

// The link from the invite email: /auth/accept-invite?token=…
export default async function AcceptInvitePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <AuthScreen>
      <AcceptInviteForm token={token} />
    </AuthScreen>
  );
}
