"use client";

import { useState } from "react";
import Link from "next/link";
import { useInboxes } from "@/features/settings/hooks/useInboxes";
import { useCaptainAssistants, useCaptainKnowledge } from "../hooks/useCaptain";

// Top-of-page hints: "not connected to any inbox" and "FAQ suggestions are ready"
export function OverviewBanners() {
  const { currentAssistantId } = useCaptainAssistants();
  const { faqs, suggestions } = useCaptainKnowledge(currentAssistantId);
  const { inboxes } = useInboxes();
  const [dismissed, setDismissed] = useState<string[]>([]);

  const hasInbox = inboxes.some((i) => i.assistantId === currentAssistantId);
  const approved = faqs.length;
  const pending = suggestions.length;
  const coverage = approved + pending ? Math.round((approved / (approved + pending)) * 100) : 100;

  const banners = [
    !hasInbox && {
      id: "inbox",
      tone: "bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200",
      text: "This assistant isn't connected to any inbox yet, so it won't respond to conversations.",
      action: { label: "Connect inbox", href: "/captain/inboxes" },
    },
    pending > 0 && {
      id: "coverage",
      tone: "bg-sky-500/10 border-sky-500/25 text-sky-800 dark:text-sky-200",
      text: `${pending} FAQ suggestions are ready for review, keeping coverage at ${coverage}%. Approve them so your assistant can resolve more on its own.`,
      action: { label: "Review suggestions", href: "/captain/faqs/suggestions" },
    },
  ].filter((b): b is Exclude<typeof b, false> => !!b && !dismissed.includes(b.id));

  return (
    <>
      {banners.map((banner) => (
        <div key={banner.id} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-[12px] ${banner.tone}`}>
          <span className="flex-1">{banner.text}</span>
          <Link href={banner.action.href} className="font-semibold underline whitespace-nowrap">
            {banner.action.label}
          </Link>
          <button type="button" onClick={() => setDismissed([...dismissed, banner.id])} title="Dismiss" className="cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      ))}
    </>
  );
}
