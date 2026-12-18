import { PageShell } from "@/components/common/PageShell";
import { CampaignList } from "@/features/campaigns/components";

export default function SmsCampaignsPage() {
  return (
    <PageShell icon="campaign" section="Campaigns" title="SMS" description="Send a one-off SMS to contacts with chosen labels at a set time.">
      <CampaignList type="sms" />
    </PageShell>
  );
}
