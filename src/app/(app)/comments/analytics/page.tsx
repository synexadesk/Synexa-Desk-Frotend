import {
  CommentsHeader,
  CommentStatTiles,
  PlatformVolumeChart,
  HandledByChart,
  SentimentChart,
  TopPostsChart,
} from "@/features/comment-review/components";

export default function CommentAnalyticsPage() {
  return (
    <div className="h-full flex flex-col">
      <CommentsHeader
        title="Analytics"
        description="Comment report: volume per platform, AI vs human, response time, sentiment and top posts."
      />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-5 space-y-4">
          <CommentStatTiles />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PlatformVolumeChart />
            <HandledByChart />
            <SentimentChart />
            <TopPostsChart />
          </div>
        </div>
      </div>
    </div>
  );
}
