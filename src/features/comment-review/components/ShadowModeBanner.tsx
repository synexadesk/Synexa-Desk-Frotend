"use client";

import Link from "next/link";
import { useModerationSettings } from "../hooks/useModerationSettings";

// Reminder on All Comments while the AI is only proposing (Comments → Rules → Shadow mode)
export function ShadowModeBanner() {
  const shadowMode = useModerationSettings((s) => s.shadowMode);
  if (!shadowMode) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-1.5 bg-sky-500/10 border-b border-sky-500/20 text-[11.5px] text-sky-800 dark:text-sky-200">
      <span className="material-symbols-outlined text-[15px]">visibility</span>
      Shadow mode: the AI only proposes. Nothing is changed on Facebook or Instagram.
      <Link href="/comments/rules" className="ml-auto underline">
        Change
      </Link>
    </div>
  );
}
