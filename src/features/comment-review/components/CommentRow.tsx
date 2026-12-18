import type { Agent, SocialComment, SocialPost } from "@/types";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { formatRelativeTime } from "@/lib/format";
import { AgentAvatar, IntentChip, SentimentChip, StatusBadge } from "./CommentBadges";
import { AiScoreBadge } from "./AiScoreBadge";

interface CommentRowProps {
  comment: SocialComment;
  post?: SocialPost;
  assignee?: Agent;
  isSelected: boolean;
  onClick: () => void;
}

// One comment in the list: who wrote it, the text, post, intent, sentiment, AI score, status, assignee
export function CommentRow({ comment, post, assignee, isSelected, onClick }: CommentRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-4 py-3 border-l-2 cursor-pointer ${
        isSelected ? "bg-theme-selected border-l-zinc-900 dark:border-l-zinc-100" : "border-l-transparent hover:bg-theme-card"
      }`}
    >
      {/* Name, @handle, time, status */}
      <div className="flex items-center gap-1.5 text-[11.5px]">
        <ChannelIcon channel={comment.platform} className="w-4 h-4" />
        <span className="font-semibold text-theme-text-primary">{comment.author.name}</span>
        <span className="text-theme-text-muted">@{comment.author.handle}</span>
        <span className="text-theme-text-dim">· {formatRelativeTime(comment.createdAt)}</span>
        <span className="ml-auto">
          <StatusBadge status={comment.status} />
        </span>
      </div>

      {/* Comment text */}
      <p className={`mt-1 text-[12.5px] text-theme-text-primary line-clamp-2 ${comment.status === "deleted" ? "line-through opacity-60" : ""}`}>
        {comment.body}
      </p>

      {/* Post / campaign, intent, sentiment, AI score, assignee */}
      <div className="mt-1.5 flex items-center gap-2 flex-wrap text-[10.5px] text-theme-text-muted">
        {post && (
          <span className="flex items-center gap-0.5 max-w-[220px] truncate" title={post.caption}>
            <span className="material-symbols-outlined text-[12px]">campaign</span>
            {post.campaign}
          </span>
        )}
        <IntentChip intent={comment.ai.intent} />
        <SentimentChip sentiment={comment.ai.sentiment} withLabel />
        <AiScoreBadge comment={comment} />
        <span className="ml-auto flex items-center gap-1">
          <AgentAvatar agent={assignee} />
          <span className={assignee ? "" : "text-theme-text-dim"}>{assignee?.name ?? "Unassigned"}</span>
        </span>
      </div>
    </button>
  );
}
