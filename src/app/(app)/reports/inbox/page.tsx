import { PageShell } from "@/components/common/PageShell";
import { BreakdownReport } from "@/features/reports/components";

export default function InboxReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="Inbox" description="The same metrics for each inbox (channel)." wide>
      <BreakdownReport kind="inbox" />
    </PageShell>
  );
}
