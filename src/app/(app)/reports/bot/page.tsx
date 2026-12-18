import { PageShell } from "@/components/common/PageShell";
import { BotReport } from "@/features/reports/components";

export default function BotReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="Bot" description="What Captain handled, solved on its own, and handed to the team." wide>
      <BotReport />
    </PageShell>
  );
}
