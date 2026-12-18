import { PageShell } from "@/components/common/PageShell";
import { CallLog } from "@/features/calls/components";

export default function CallsPage() {
  return (
    <PageShell icon="call" section="Calls" title="Call log" description="Voice calls from inboxes that support calling." wide>
      <CallLog />
    </PageShell>
  );
}
