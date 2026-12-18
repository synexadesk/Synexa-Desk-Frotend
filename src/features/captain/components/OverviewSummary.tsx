"use client";

import { useState } from "react";
import { Select } from "@/components/ui/select";
import { useAuth } from "@/providers/AuthProvider";
import { useCaptainUiStore } from "../hooks/useCaptain";
import { useOverview } from "../hooks/useOverview";
import { RANGES } from "../lib/overview";

// "Hello, Alex!" + summary points you can flip through, and the period picker
export function OverviewSummary() {
  const { user } = useAuth();
  const { overviewRange, setOverviewRange } = useCaptainUiStore();
  const data = useOverview();
  const [point, setPoint] = useState(0);

  const autoRate = data.handled ? Math.round((data.resolvedByCaptain / data.handled) * 100) : 0;
  const topReason = data.handoffReasons[0];
  const points = [
    data.handled > 0
      ? `Captain resolved ${autoRate}% of ${data.handled} conversations on its own (${data.runs} runs).`
      : "No Captain runs recorded in this period yet.",
    topReason && topReason.value > 0
      ? `Top fallback: "${topReason.label}" (${topReason.value}).`
      : "No handoffs or errors recorded in this period.",
    data.tokenBudget > 0
      ? `Monthly token usage: ${data.monthTokens.toLocaleString()} / ${data.tokenBudget.toLocaleString()} tokens.`
      : `Monthly token usage: ${data.monthTokens.toLocaleString()} tokens (unlimited budget).`,
  ];

  return (
    <section className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-sky-500/10 border border-theme-border-rim">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-theme-text-muted font-mono">Captain summary</p>
          <h2 className="mt-1 text-[18px] font-semibold text-theme-text-primary">Hello, {user?.name?.split(" ")[0] || "there"}!</h2>
        </div>
        <Select value={overviewRange} onChange={(e) => setOverviewRange(e.target.value)} className="h-8" aria-label="Period">
          {RANGES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </Select>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <p className="flex-1 text-[13px] text-theme-text-secondary">{points[point % points.length]}</p>
        <button type="button" onClick={() => setPoint(point + points.length - 1)} title="Previous summary point" className="w-7 h-7 rounded-lg hover:bg-theme-subtle cursor-pointer">
          ‹
        </button>
        <span className="text-[11px] text-theme-text-muted">
          {(point % points.length) + 1}/{points.length}
        </span>
        <button type="button" onClick={() => setPoint(point + 1)} title="Next summary point" className="w-7 h-7 rounded-lg hover:bg-theme-subtle cursor-pointer">
          ›
        </button>
      </div>
    </section>
  );
}
