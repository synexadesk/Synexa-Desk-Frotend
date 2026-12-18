import type { SocialComment } from "@/types";

// "AI replied · 92%" in green when the AI answered, otherwise just "AI 45%" in grey
export function AiScoreBadge({ comment }: { comment: SocialComment }) {
  const aiReplied = comment.thread.some((reply) => reply.kind === "ai");
  const score = comment.ai.confidence;

  if (aiReplied) {
    return (
      <span
        className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold"
        title="AI replied. This is how confident the AI was."
      >
        <span className="material-symbols-outlined text-[12px]">smart_toy</span>
        AI replied · {score}%
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-theme-text-muted" title="AI confidence">
      <span className="material-symbols-outlined text-[12px]">smart_toy</span>
      {score}%
    </span>
  );
}
