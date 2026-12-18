import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

// The link from the email: /auth/reset-password?token=…
export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <AuthScreen>
      <ResetPasswordForm token={token} />
    </AuthScreen>
  );
}
