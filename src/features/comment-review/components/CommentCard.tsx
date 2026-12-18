import type { SocialComment } from "@/types";
import { ChannelIcon } from "@/components/common/ChannelBadge";
import { formatRelativeTime } from "@/lib/format";
import { PLATFORM_META } from "../constants";
import { StatusBadge } from "./CommentBadges";

// The full comment. Only name + @handle are shown (no full profile).
export function CommentCard({ comment }: { comment: SocialComment }) {
  return (
    <div className="p-3 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
      <div className="flex items-center gap-1.5 text-[11.5px]">
        <ChannelIcon channel={comment.platform} className="w-4 h-4" />
        <span className="font-semibold text-theme-text-primary">{comment.author.name}</span>
        <span className="text-theme-text-muted">@{comment.author.handle}</span>
        <span className="ml-auto">
          <StatusBadge status={comment.status} />
        </span>
      </div>
      <p className="text-[13px] text-theme-text-primary leading-relaxed whitespace-pre-wrap">{comment.body}</p>
      <p className="text-[10.5px] text-theme-text-dim">
        {PLATFORM_META[comment.platform].label} · {formatRelativeTime(comment.createdAt)}
      </p>
    </div>
  );
}
