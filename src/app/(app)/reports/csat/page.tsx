import { PageShell } from "@/components/common/PageShell";
import { CsatReport } from "@/features/reports/components";

export default function CsatReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="CSAT" description="Customer satisfaction survey answers." wide>
      <CsatReport />
    </PageShell>
  );
}
