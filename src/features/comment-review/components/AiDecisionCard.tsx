"use client";

import type { SocialComment } from "@/types";
import { useRules } from "../hooks/useRules";
import { RULE_ACTION_META } from "../constants";
import { ConfidenceMeter, IntentChip, SentimentChip } from "./CommentBadges";

// What the AI thought about the comment and what it did
export function AiDecisionCard({ comment }: { comment: SocialComment }) {
  const { data: rules } = useRules();
  const rule = rules?.find((r) => r.id === comment.ai.ruleId);

  return (
    <div className="p-3 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
      <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">
        <span className="material-symbols-outlined text-[14px] text-emerald-500">smart_toy</span>
        AI decision
      </p>

      <div className="flex items-center gap-2 flex-wrap">
        <IntentChip intent={comment.ai.intent} />
        <SentimentChip sentiment={comment.ai.sentiment} withLabel />
        <span className="ml-auto">
          <ConfidenceMeter value={comment.ai.confidence} threshold={rule?.threshold} />
        </span>
      </div>

      <p className="text-[11px] text-theme-text-muted">
        <span className="font-semibold text-theme-text-primary">{RULE_ACTION_META[comment.ai.action].label}.</span>{" "}
        {comment.ai.reason}
        {rule && ` (rule threshold ${rule.threshold}%)`}
      </p>
    </div>
  );
}
