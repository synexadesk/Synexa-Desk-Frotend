import type { Metadata } from "next";
import { AuthScreen } from "@/features/auth/components/AuthScreen";

export const metadata: Metadata = {
  title: "Authentication | OmniDesk AI",
  description: "Sign in to your Shopify Omnichannel AI Inbox workspace",
};

export default function AuthPage() {
  return <AuthScreen />;
}
