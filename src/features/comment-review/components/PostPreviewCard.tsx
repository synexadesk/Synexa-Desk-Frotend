import type { SocialPost } from "@/types";
import { PLATFORM_META } from "../constants";

// The post the comment was written on
export function PostPreviewCard({ post }: { post: SocialPost }) {
  return (
    <div className="flex gap-2.5 p-2 rounded-xl bg-theme-cardalt border border-theme-border-subtle">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={post.thumbnailUrl} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0 bg-theme-subtle" />
      <div className="min-w-0 space-y-0.5">
        <p className="text-[10px] font-mono uppercase text-theme-text-dim">
          {PLATFORM_META[post.platform].label} post · {post.campaign}
        </p>
        <p className="text-[11.5px] text-theme-text-secondary line-clamp-2">{post.caption}</p>
        <a href={post.url} target="_blank" rel="noreferrer" className="text-[10.5px] font-semibold text-theme-text-primary hover:underline">
          Open post ↗
        </a>
      </div>
    </div>
  );
}
