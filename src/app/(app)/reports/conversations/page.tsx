import { PageShell } from "@/components/common/PageShell";
import { ConversationsReport } from "@/features/reports/components";

export default function ConversationsReportPage() {
  return (
    <PageShell icon="bar_chart" section="Reports" title="Conversations" description="Tickets, messages, response and resolution times over time." wide>
      <ConversationsReport />
    </PageShell>
  );
}
