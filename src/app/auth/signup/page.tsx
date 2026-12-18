import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { SignupForm } from "@/features/auth/components/SignupForm";

export default function SignupPage() {
  return (
    <AuthScreen>
      <SignupForm />
    </AuthScreen>
  );
}
