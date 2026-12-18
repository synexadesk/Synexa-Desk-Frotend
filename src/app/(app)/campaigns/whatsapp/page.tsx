import { PageShell } from "@/components/common/PageShell";
import { CampaignList } from "@/features/campaigns/components";

export default function WhatsappCampaignsPage() {
  return (
    <PageShell icon="campaign" section="Campaigns" title="WhatsApp" description="Broadcast an approved WhatsApp template to contacts with chosen labels.">
      <CampaignList type="whatsapp" />
    </PageShell>
  );
}
