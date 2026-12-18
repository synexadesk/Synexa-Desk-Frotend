import { PageShell } from "@/components/common/PageShell";
import { BreakdownReport } from "@/features/reports/components";

export default function TeamReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="Team" description="The same metrics for each team." wide>
      <BreakdownReport kind="team" />
    </PageShell>
  );
}
