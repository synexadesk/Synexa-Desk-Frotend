import type { Agent, CommentIntent, CommentSentiment, CommentStatus } from "@/types";
import { INTENT_META, SENTIMENT_META, STATUS_META } from "../constants";

export function StatusBadge({ status }: { status: CommentStatus }) {
  // Unknown status (e.g. old data or a new backend status) → plain grey label instead of crashing
  const meta = STATUS_META[status] ?? { label: String(status), badge: "bg-theme-subtle text-theme-text-muted border-theme-border-rim", dot: "bg-zinc-400" };
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-[1px] rounded-md border text-[10px] font-semibold whitespace-nowrap ${meta.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function IntentChip({ intent }: { intent: CommentIntent }) {
  const meta = INTENT_META[intent];
  return (
    <span className={`px-1.5 py-[1px] rounded text-[10px] font-medium whitespace-nowrap ${meta.chip}`}>{meta.label}</span>
  );
}

export function SentimentChip({ sentiment, withLabel }: { sentiment: CommentSentiment; withLabel?: boolean }) {
  const meta = SENTIMENT_META[sentiment];
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] font-medium ${meta.tone}`} title={`${meta.label} sentiment`}>
      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
        {meta.icon}
      </span>
      {withLabel ? meta.label : <span className="sr-only">{meta.label} sentiment</span>}
    </span>
  );
}

export function ConfidenceMeter({ value, threshold }: { value: number; threshold?: number }) {
  const color = value >= 80 ? "bg-emerald-500" : value >= 60 ? "bg-amber-500" : "bg-rose-500";
  return (
    <div className="flex items-center gap-1.5" title={`AI confidence ${value}%`}>
      <div className="relative w-14 h-1.5 rounded-full bg-theme-subtle overflow-hidden" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="AI confidence">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
        {threshold !== undefined && (
          <div className="absolute top-0 h-full w-px bg-theme-text-primary/60" style={{ left: `${threshold}%` }} />
        )}
      </div>
      <span className="font-mono text-[10px] text-theme-text-muted tabular-nums">{value}%</span>
    </div>
  );
}

export function AgentAvatar({ agent, size = "sm" }: { agent?: Agent | null; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "w-5 h-5 text-[8.5px]" : "w-7 h-7 text-[10px]";
  if (!agent) {
    return (
      <span
        className={`${dims} rounded-full border border-dashed border-theme-border-rim text-theme-text-dim flex items-center justify-center flex-shrink-0`}
        title="Unassigned"
      >
        <span className="material-symbols-outlined text-[11px]">person</span>
      </span>
    );
  }
  return (
    <span
      className={`${dims} rounded-full bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-900 font-bold flex items-center justify-center flex-shrink-0`}
      title={`Assigned to ${agent.name}`}
    >
      {agent.initials}
    </span>
  );
}
