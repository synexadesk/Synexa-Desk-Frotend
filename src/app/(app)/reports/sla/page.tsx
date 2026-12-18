import { PageShell } from "@/components/common/PageShell";
import { SlaReport } from "@/features/reports/components";

export default function SlaReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="SLA" description="Tickets that met or missed their SLA targets." wide>
      <SlaReport />
    </PageShell>
  );
}
