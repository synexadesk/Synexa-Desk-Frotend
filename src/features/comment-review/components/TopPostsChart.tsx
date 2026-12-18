"use client";

import { useAllComments, useCommentMeta } from "../hooks/useComments";
import { countBy } from "../lib/analytics";
import { PLATFORM_META } from "../constants";
import { ChartCard } from "./ChartCard";
import { RankedBars } from "./RankedBars";

// The 5 posts with the most comments
export function TopPostsChart() {
  const { data: comments = [] } = useAllComments();
  const { data: meta } = useCommentMeta();
  const counts = countBy(comments, (c) => c.postId);

  const rows = (meta?.posts ?? [])
    .map((post) => ({ label: `${PLATFORM_META[post.platform].label} · ${post.campaign}`, value: counts[post.id] ?? 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <ChartCard title="Top posts by comments">
      <RankedBars rows={rows} />
    </ChartCard>
  );
}
