"use client";

import Link from "next/link";
import { useCaptainAssistants, useCaptainKnowledge } from "../hooks/useCaptain";
import { OverviewCard } from "./OverviewCard";

// How much of the knowledge is approved (approved FAQs vs waiting suggestions) + counts
export function KnowledgeCoverage() {
  const { currentAssistantId } = useCaptainAssistants();
  const { faqs, suggestions, documents } = useCaptainKnowledge(currentAssistantId);
  const approved = faqs.length;
  const pending = suggestions.length;
  const docs = documents.length;
  const pct = approved + pending ? Math.round((approved / (approved + pending)) * 100) : 100;

  const stats = [
    { label: "Approved FAQs", value: approved, href: "/captain/faqs" },
    { label: "FAQ suggestions", value: pending, href: "/captain/faqs/suggestions" },
    { label: "Documents", value: docs, href: "/captain/documents" },
  ];

  return (
    <OverviewCard title="Knowledge coverage" right={<span className="text-[12px] font-semibold text-theme-text-primary">{pct}% approved</span>}>
      {/* meter: same blue, lighter track */}
      <div className="h-2 rounded-full bg-[#cde2fb] dark:bg-[#184f95] overflow-hidden" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Knowledge approved">
        <div className="h-full rounded-full bg-[#2a78d6] dark:bg-[#3987e5]" style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="p-2.5 rounded-lg bg-theme-cardalt border border-theme-border-subtle hover:bg-theme-subtle">
            <p className="text-[18px] font-semibold text-theme-text-primary tabular-nums">{stat.value}</p>
            <p className="text-[11px] text-theme-text-muted">{stat.label}</p>
          </Link>
        ))}
      </div>
    </OverviewCard>
  );
}
