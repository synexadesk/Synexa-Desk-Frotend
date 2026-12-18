import { PageShell } from "@/components/common/PageShell";
import { OverviewReport } from "@/features/reports/components";

export default function ReportsOverviewPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="Overview" description="Live numbers: what is open, waiting and who is online right now." wide>
      <OverviewReport />
    </PageShell>
  );
}
