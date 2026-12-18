"use client";

import { useState } from "react";
import type { CommentPlatform, RoutingRule } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useTestRule } from "../../hooks/useRules";
import { INTENT_META, PLATFORM_META, PLATFORM_ORDER, RULE_ACTION_META } from "../../constants";
import { ConfidenceMeter, IntentChip, SentimentChip, StatusBadge } from "../CommentBadges";

interface RuleTestDialogProps {
  rule: RoutingRule;
  open: boolean;
  onClose: () => void;
}

const SAMPLES: Partial<Record<RoutingRule["intent"], string>> = {
  positive: "Absolutely love this collection 😍 so beautiful!",
  price: "What's the price of the peach suit? How much?",
  question: "Is this available in size M? Do you deliver to Quetta?",
  order_issue: "Where is my order #4821? Still not received, tracking not updating",
  complaint: "Worst quality ever, the shirt was torn. Totally disappointed.",
  scam: "Get FREE followers now 🚀 click bit.ly/grow and earn money from home",
  vulgar: "shut up, this is so stupid",
  unclear: "hmm",
};

export function RuleTestDialog({ rule, open, onClose }: RuleTestDialogProps) {
  const [text, setText] = useState(SAMPLES[rule.intent] ?? "");
  const [platform, setPlatform] = useState<CommentPlatform>(rule.platform === "all" ? "instagram" : rule.platform);
  const test = useTestRule();
  const result = test.data;
  const firedThisRule = result?.rule?.id === rule.id;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={`Test rule · ${INTENT_META[rule.intent].label}`}
      description="Dry run against the live rules and AI settings. Nothing is posted and nothing is logged."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button size="sm" icon="science" disabled={!text.trim() || test.isPending} onClick={() => test.mutate({ text, platform })}>
            {test.isPending ? "Testing…" : "Run test"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            aria-label="Sample comment"
            placeholder="Type a sample comment…"
            className="flex-1 resize-none px-2.5 py-2 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary placeholder:text-theme-text-dim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
          />
          <Select aria-label="Platform" value={platform} onChange={(e) => setPlatform(e.target.value as CommentPlatform)} className="sm:w-32">
            {PLATFORM_ORDER.map((p) => (
              <option key={p} value={p}>
                {PLATFORM_META[p].label}
              </option>
            ))}
          </Select>
        </div>

        {test.isError && (
          <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
            {test.error.message}
          </p>
        )}

        {result && (
          <div className="rounded-xl border border-theme-border-subtle bg-theme-panel p-3 space-y-2.5" aria-live="polite">
            <div
              className={`flex items-center gap-1.5 text-[12px] font-semibold ${
                firedThisRule ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{firedThisRule ? "check_circle" : "info"}</span>
              {firedThisRule
                ? "This rule fires"
                : result.rule
                  ? `A different rule fires: ${INTENT_META[result.rule.intent].label} → ${RULE_ACTION_META[result.rule.action].label}`
                  : "No rule fires"}
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div>
                <dt className="text-theme-text-dim">Intent</dt>
                <dd className="mt-0.5"><IntentChip intent={result.decision.intent} /></dd>
              </div>
              <div>
                <dt className="text-theme-text-dim">Sentiment</dt>
                <dd className="mt-0.5"><SentimentChip sentiment={result.decision.sentiment} withLabel /></dd>
              </div>
              <div>
                <dt className="text-theme-text-dim">Confidence</dt>
                <dd className="mt-1"><ConfidenceMeter value={result.decision.confidence} threshold={result.rule?.threshold} /></dd>
              </div>
              <div>
                <dt className="text-theme-text-dim">Resulting status</dt>
                <dd className="mt-0.5"><StatusBadge status={result.resultingStatus} /></dd>
              </div>
            </dl>

            <div className="text-[11.5px] space-y-1">
              <p>
                <span className="font-semibold text-theme-text-primary">AI would: </span>
                <span className="text-theme-text-secondary">{RULE_ACTION_META[result.decision.action].description}</span>
              </p>
              <p className="text-theme-text-muted">{result.decision.reason}</p>
            </div>

            {result.decision.replyText && (
              <div className="p-2 rounded-lg bg-theme-card border border-theme-border-subtle">
                <p className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono mb-0.5">Reply preview</p>
                <p className="text-[12px] text-theme-text-primary">{result.decision.replyText}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}
