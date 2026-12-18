"use client";

import { useState } from "react";
import { InitialsAvatar } from "@/components/common/InitialsAvatar";
import { formatRelativeTime } from "@/lib/format";
import { ChartCard } from "@/features/comment-review/components/ChartCard";
import { RankedBars } from "@/features/comment-review/components/RankedBars";
import { downloadCsv } from "../demo";
import { useCsatReport } from "../hooks/useReports";
import { ReportToolbar } from "./ReportToolbar";
import { ReportStatus } from "./ReportStatus";

// 5 = Excellent … 1 = Poor: the face, the name and the colours used in the bar and in the table
const RATINGS: Record<number, { label: string; face: string; bar: string; pill: string }> = {
  5: { label: "Excellent", face: "😍", bar: "bg-green-500", pill: "bg-green-500/15 text-green-800 dark:text-green-300" },
  4: { label: "Good", face: "😀", bar: "bg-green-300", pill: "bg-lime-400/20 text-lime-800 dark:text-lime-300" },
  3: { label: "Average", face: "😐", bar: "bg-yellow-300", pill: "bg-yellow-400/25 text-yellow-800 dark:text-yellow-300" },
  2: { label: "Fair", face: "😕", bar: "bg-amber-400", pill: "bg-amber-400/20 text-amber-800 dark:text-amber-300" },
  1: { label: "Poor", face: "😞", bar: "bg-orange-400", pill: "bg-orange-400/20 text-orange-800 dark:text-orange-300" },
};
const percent = (value: number | null) => (value == null ? "—" : `${value}%`);

// A long comment shows two lines and a "Show more" link
function Comment({ text }: { text: string | null }) {
  const [open, setOpen] = useState(false);
  if (!text) return <span className="italic text-theme-text-dim">No feedback provided</span>;
  const isLong = text.length > 90;
  return (
    <span className="text-theme-text-primary">
      <span className={isLong && !open ? "line-clamp-2" : ""}>{text}</span>
      {isLong && (
        <button type="button" onClick={() => setOpen(!open)} className="text-sky-600 dark:text-sky-400 hover:underline cursor-pointer">
          {open ? "Show less" : "Show more"}
        </button>
      )}
    </span>
  );
}

// Reports → CSAT: customers' answers to "How did we do?" after their ticket was solved (from the backend)
export function CsatReport() {
  const { data, isLoading, error } = useCsatReport();
  const total = data?.responses ?? 0;
  const countOf = (rating: number) => data?.ratings.find((r) => r.rating === rating)?.count ?? 0;

  return (
    <div className="space-y-4">
      <ReportToolbar
        showGrouping={false}
        onDownload={() =>
          data &&
          downloadCsv(
            "csat-report.csv",
            data.latest.map((r) => ({ ticket: `#${r.ticket_number}`, customer: r.contact_name ?? "", rating: r.rating, comment: r.comment ?? "", agent: r.agent_name ?? "", date: r.created_at.slice(0, 10) })),
          )
        }
      />
      {!data ? (
        <ReportStatus isLoading={isLoading} error={error} />
      ) : (
        <>
          {/* three big numbers in one card */}
          <div className="grid grid-cols-1 sm:grid-cols-3 sm:divide-x divide-theme-border-subtle rounded-xl bg-theme-card border border-theme-border-rim">
            {[
              { label: "Total responses", value: total, note: "" },
              { label: "Satisfaction score", value: percent(data.satisfaction), note: "Rated Good or Excellent" },
              { label: "Response rate", value: percent(data.response_rate), note: `Of ${data.surveys_sent} surveys sent` },
            ].map((s) => (
              <div key={s.label} className="p-4">
                <p className="text-[12px] text-theme-text-muted">{s.label}</p>
                <p className="text-[26px] font-semibold text-theme-text-primary tabular-nums leading-tight">{s.value}</p>
                {s.note && <p className="text-[11px] text-theme-text-dim">{s.note}</p>}
              </div>
            ))}
          </div>

          {/* one coloured bar for all ratings, then what each colour is */}
          <div className="rounded-xl bg-theme-card border border-theme-border-rim p-4 space-y-3">
            <p className="text-[12px] text-theme-text-muted">Rating distribution</p>
            <div className="flex h-6 w-full overflow-hidden rounded-md bg-theme-subtle" role="img" aria-label="Rating distribution">
              {[5, 4, 3, 2, 1].map((rating) =>
                countOf(rating) ? <div key={rating} className={RATINGS[rating].bar} style={{ width: `${(countOf(rating) / total) * 100}%` }} title={`${RATINGS[rating].label}: ${countOf(rating)}`} /> : null,
              )}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-theme-text-secondary">
              {[5, 4, 3, 2, 1].map((rating) => (
                <span key={rating}>
                  {RATINGS[rating].face} {RATINGS[rating].label}{" "}
                  <b className="text-theme-text-primary">{total ? ((countOf(rating) / total) * 100).toFixed(2).replace(/\.?0+$/, "") : 0}%</b> <span className="text-theme-text-dim">({countOf(rating)})</span>
                </span>
              ))}
            </div>
          </div>

          {/* the answers */}
          <div className="rounded-xl bg-theme-card border border-theme-border-rim overflow-x-auto">
            {data.latest.length === 0 ? (
              <p className="p-4 text-[12.5px] text-theme-text-muted">No answers in this period yet.</p>
            ) : (
              <table className="w-full text-[12.5px] min-w-[640px]">
                <thead>
                  <tr className="text-left text-theme-text-primary">
                    <th className="px-4 py-3 font-semibold">Contact</th>
                    <th className="px-3 py-3 font-semibold">Rating</th>
                    <th className="px-3 py-3 font-semibold">Feedback comment</th>
                    <th className="px-3 py-3 font-semibold">Handled by</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border-subtle border-t border-theme-border-subtle">
                  {data.latest.slice(0, 50).map((r) => (
                    <tr key={r.ticket_id} className="align-top">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <InitialsAvatar name={r.contact_name ?? "Customer"} />
                          <div>
                            <p className="font-medium text-theme-text-primary">{r.contact_name ?? "Customer"}</p>
                            <p className="text-[11px] text-theme-text-dim">
                              #{r.ticket_number} · {formatRelativeTime(r.created_at)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[12px] font-medium ${RATINGS[r.rating]?.pill ?? ""}`}>
                          {RATINGS[r.rating]?.face} {RATINGS[r.rating]?.label ?? r.rating}
                        </span>
                      </td>
                      <td className="px-3 py-3 max-w-[320px]">
                        <Comment text={r.comment} />
                      </td>
                      <td className="px-3 py-3">
                        {r.agent_name ? (
                          <span className="inline-flex items-center gap-1.5 text-theme-text-primary">
                            <InitialsAvatar name={r.agent_name} size={22} />
                            {r.agent_name}
                          </span>
                        ) : (
                          <span className="italic text-theme-text-dim">No assigned agent</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {data.per_agent.length > 0 && (
            <ChartCard title="Average rating by agent">
              <RankedBars rows={data.per_agent.map((a) => ({ label: `${a.name} (${a.responses} answer${a.responses === 1 ? "" : "s"})`, value: a.average }))} />
            </ChartCard>
          )}
        </>
      )}
    </div>
  );
}
