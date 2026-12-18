import { PageShell } from "@/components/common/PageShell";
import { BreakdownReport } from "@/features/reports/components";

export default function AgentsReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="Agents" description="The same metrics for each agent." wide>
      <BreakdownReport kind="agents" />
    </PageShell>
  );
}
