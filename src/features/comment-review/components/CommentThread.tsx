import type { ThreadReply } from "@/types";
import { formatRelativeTime } from "@/lib/format";

// Replies under the comment: AI replies, agent replies and customer follow-ups
export function CommentThread({ replies }: { replies: ThreadReply[] }) {
  if (replies.length === 0) {
    return <p className="text-[11px] text-theme-text-dim px-1">No replies yet.</p>;
  }

  return (
    <div className="space-y-2">
      <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Replies</p>
      {replies.map((reply) => (
        <div
          key={reply.id}
          className={`p-2.5 rounded-xl border text-[12px] ${
            reply.kind === "ai"
              ? "bg-emerald-500/5 border-emerald-500/30"
              : reply.kind === "agent"
              ? "bg-theme-card border-theme-border-rim"
              : "bg-theme-bubble border-theme-border-subtle"
          }`}
        >
          <div className="flex items-center gap-1.5 mb-1 text-[10.5px]">
            <span className="font-semibold text-theme-text-primary">
              {reply.kind === "ai" ? "🤖 AI Autopilot" : reply.author}
            </span>
            <span className="ml-auto text-theme-text-dim">{formatRelativeTime(reply.createdAt)}</span>
          </div>
          <p className="text-theme-text-secondary leading-relaxed">{reply.body}</p>
        </div>
      ))}
    </div>
  );
}
