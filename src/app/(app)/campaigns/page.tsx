import { PageShell } from "@/components/common/PageShell";
import { CampaignList } from "@/features/campaigns/components";

export default function LiveChatCampaignsPage() {
  return (
    <PageShell icon="campaign" section="Campaigns" title="Live chat" description="Show a message to website visitors on chosen pages after some time, from a chosen agent.">
      <CampaignList type="live_chat" />
    </PageShell>
  );
}
