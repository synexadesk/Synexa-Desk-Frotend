import {
  CaptainPage,
  OverviewBanners,
  OverviewSummary,
  MetricTiles,
  ResolutionFlow,
  HandoffReasons,
  ResolutionTrend,
  CaptainCsat,
  KnowledgeCoverage,
  QuickLinks,
} from "@/features/captain/components";

export default function CaptainOverviewPage() {
  return (
    <CaptainPage title="Overview">
      <OverviewBanners />
      <OverviewSummary />
      <MetricTiles />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ResolutionFlow />
        <HandoffReasons />
        <ResolutionTrend />
        <CaptainCsat />
      </div>
      <KnowledgeCoverage />
      <QuickLinks />
    </CaptainPage>
  );
}
