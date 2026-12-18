import type { CommentStatus } from "@/types";
import { STATUS_META } from "../constants";
import { StatusBadge } from "./CommentBadges";

// The normal order a comment moves through, shown at the top of the guide
const FLOW: CommentStatus[][] = [["new"], ["ai_replied", "assigned"], ["resolved"]];

// Explains every status: what it means, what sets it, what the agent does, and which tab shows it
export function StatusGuide() {
  return (
    <div className="space-y-4">
      {/* Flow: New → AI Replied / Assigned → Resolved */}
      <div className="flex items-center gap-2 flex-wrap p-3 rounded-xl bg-theme-card border border-theme-border-rim text-[11px] text-theme-text-muted">
        {FLOW.map((step, i) => (
          <div key={i} className="flex items-center gap-2">
            {i > 0 && <span className="material-symbols-outlined text-[16px]">arrow_forward</span>}
            <div className="flex items-center gap-1">
              {step.map((status) => (
                <StatusBadge key={status} status={status} />
              ))}
            </div>
          </div>
        ))}
        <span className="ml-2 text-theme-text-dim">
          Any comment can be <StatusBadge status="hidden" /> or <StatusBadge status="deleted" />, and restored back to New.
        </span>
      </div>

      {/* One card per status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {(Object.keys(STATUS_META) as CommentStatus[]).map((status) => {
          const meta = STATUS_META[status];
          return (
            <div key={status} className="p-3 rounded-xl bg-theme-card border border-theme-border-rim space-y-1.5 text-[11.5px]">
              <div className="flex items-center justify-between">
                <StatusBadge status={status} />
                <span className="text-[10px] font-mono text-theme-text-dim">Filter: {meta.shownIn}</span>
              </div>
              <p className="text-theme-text-primary font-medium">{meta.description}</p>
              <p className="text-theme-text-muted">
                <span className="font-semibold text-theme-text-secondary">When: </span>
                {meta.appliedWhen}
              </p>
              <p className="text-theme-text-muted">
                <span className="font-semibold text-theme-text-secondary">Agent does: </span>
                {meta.agentTodo}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
