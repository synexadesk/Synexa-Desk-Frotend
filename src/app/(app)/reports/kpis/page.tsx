import { PageShell } from "@/components/common/PageShell";
import { KpiReport } from "@/features/reports/components";

export default function KpiReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="KPIs" description="15 numbers for the support team, for the dates you choose." wide>
      <KpiReport />
    </PageShell>
  );
}
