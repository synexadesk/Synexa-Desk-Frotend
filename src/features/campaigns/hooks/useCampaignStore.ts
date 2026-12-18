import { create } from "zustand";
import { useSettingsStore } from "@/features/settings/hooks/useSettingsStore";

export type CampaignType = "live_chat" | "sms" | "whatsapp";

export interface Campaign {
  id: string;
  type: CampaignType;
  title: string;
  inboxId: string;
  message: string; // live chat + SMS
  // Live chat: shown to website visitors
  senderId?: string; // agent shown as the sender
  pageContains?: string; // only on pages whose address contains this
  delaySeconds?: number; // after this long on the page
  businessHoursOnly?: boolean;
  enabled?: boolean;
  // SMS + WhatsApp: sent once to an audience
  audienceLabels?: string[];
  scheduledAt?: string;
  templateId?: string; // WhatsApp
  variables?: string[]; // WhatsApp {{1}}, {{2}}… values
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

const MOCK_CAMPAIGNS: Campaign[] = [
  { id: "cmp-1", type: "live_chat", title: "Help choosing a size", inboxId: "inbox-web", message: "Not sure about your size? Tell us your height and we'll help 🙂", senderId: "agent-sara", pageContains: "/products", delaySeconds: 30, businessHoursOnly: true, enabled: true },
  { id: "cmp-2", type: "live_chat", title: "Winter sale welcome", inboxId: "inbox-web", message: "Winter sale is live: 30% off jackets. Need help finding something?", senderId: "agent-alex", pageContains: "/collections/winter-sale", delaySeconds: 10, businessHoursOnly: false, enabled: false },
  { id: "cmp-3", type: "sms", title: "11.11 sale reminder", inboxId: "inbox-sms", message: "ABC Fashion 11.11 sale starts tomorrow: up to 50% off. Reply STOP to opt out.", audienceLabels: ["vip"], scheduledAt: ago(-24 * 60) },
  { id: "cmp-4", type: "whatsapp", title: "Cart reminder for VIPs", inboxId: "inbox-whatsapp", message: "", templateId: "tpl-cart", variables: ["there", "VIP10"], audienceLabels: ["vip"], scheduledAt: ago(3 * 24 * 60) },
];

interface CampaignState {
  campaigns: Campaign[];
  save: (campaign: Omit<Campaign, "id"> & { id?: string }) => void;
  remove: (id: string) => void;
}

let idCounter = 0;

export const useCampaignStore = create<CampaignState>((set, get) => ({
  campaigns: MOCK_CAMPAIGNS,
  save: (campaign) => {
    const { campaigns } = get();
    set({
      campaigns: campaign.id ? campaigns.map((c) => (c.id === campaign.id ? { ...c, ...campaign } : c)) : [...campaigns, { ...campaign, id: `cmp-${Date.now()}-${idCounter++}` }],
    });
    useSettingsStore.getState().log(`${campaign.id ? "Updated" : "Created"} campaign "${campaign.title}"`);
  },
  remove: (id) => {
    const c = get().campaigns.find((x) => x.id === id);
    set({ campaigns: get().campaigns.filter((x) => x.id !== id) });
    useSettingsStore.getState().log(`Deleted campaign "${c?.title}"`);
  },
}));
