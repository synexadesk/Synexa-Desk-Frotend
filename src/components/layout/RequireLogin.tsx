"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

// The app's pages need a login. Without one, you are sent to the login page.
export function RequireLogin({ children }: { children: React.ReactNode }) {
  const { isReady, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isReady && !isAuthenticated) router.replace("/auth");
  }, [isReady, isAuthenticated, router]);

  if (!isReady || !isAuthenticated) return null; // a moment while the saved login is read
  return <>{children}</>;
}
