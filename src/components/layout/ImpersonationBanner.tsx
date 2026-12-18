"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

// Shown across the app while a super admin uses it as someone else (Super Admin → Users → Log in as)
export function ImpersonationBanner() {
  const { isImpersonating, user, stopImpersonating } = useAuth();
  const router = useRouter();
  if (!isImpersonating) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-1.5 bg-amber-500 text-[12px] font-medium text-zinc-900" role="status">
      <span className="material-symbols-outlined text-[16px]">person_search</span>
      You are using OmniDesk as {user?.name} ({user?.email}).
      <button
        type="button"
        onClick={() => {
          stopImpersonating();
          router.push("/super-admin/users");
        }}
        className="ml-auto underline font-semibold cursor-pointer"
      >
        Back to Super Admin
      </button>
    </div>
  );
}
