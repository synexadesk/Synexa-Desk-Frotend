import type { ChannelType } from "@/types";

// The logged-in agent (demo). Profile settings and the profile menu edit this agent.
export const CURRENT_AGENT_ID = "agent-alex";

// Channels you can add in Settings → Inboxes, and the details each one needs
// One entry per channel.
//   fields       public details, asked when the inbox is added (saved as normal settings)
//   credentials  the provider's keys, asked in Configuration → Connect (checked by the provider, saved encrypted)
interface ChannelField {
  key: string;
  label: string;
  placeholder: string;
  secret?: boolean; // shown as a password box
  optional?: boolean;
}

export const INBOX_CHANNELS: { channel: ChannelType; label: string; description: string; fields: ChannelField[]; credentials?: ChannelField[] }[] = [
  {
    channel: "web",
    label: "Website",
    description: "Chat widget on your store's website",
    fields: [
      { key: "websiteName", label: "Website name", placeholder: "ABC Fashion" },
      { key: "domain", label: "Website domain", placeholder: "abcfashion.pk" },
    ],
  },
  {
    channel: "whatsapp",
    label: "WhatsApp",
    description: "WhatsApp Business (Cloud API)",
    fields: [],
    credentials: [
      { key: "phone_number_id", label: "Phone number ID", placeholder: "Meta → WhatsApp → API setup, e.g. 109876543210" },
      { key: "access_token", label: "Access token", placeholder: "A permanent access token from Meta", secret: true },
      { key: "business_account_id", label: "WhatsApp Business Account ID", placeholder: "Optional", optional: true },
    ],
  },
  {
    channel: "instagram",
    label: "Instagram",
    description: "Instagram direct messages",
    fields: [],
    credentials: [
      { key: "instagram_account_id", label: "Instagram account ID", placeholder: "From Meta → Instagram settings" },
      { key: "page_access_token", label: "Page access token", placeholder: "Token of the Facebook page linked to the account", secret: true },
    ],
  },
  {
    channel: "messenger",
    label: "Facebook Messenger",
    description: "Messages to your Facebook page",
    fields: [],
    credentials: [
      { key: "page_id", label: "Facebook page ID", placeholder: "e.g. 1029384756" },
      { key: "page_access_token", label: "Page access token", placeholder: "From Meta → your app → Messenger", secret: true },
    ],
  },
  { channel: "tiktok", label: "TikTok", description: "Direct messages to your TikTok business account (Sign in with TikTok)", fields: [] },
  { channel: "email", label: "Email", description: "A support email address", fields: [{ key: "email", label: "Email address", placeholder: "support@yourstore.pk" }] },
  { channel: "shopify", label: "Shopify chat", description: "Chat on your Shopify store + its orders", fields: [{ key: "storeUrl", label: "Store URL", placeholder: "yourstore.myshopify.com" }] },
  {
    channel: "sms",
    label: "SMS",
    description: "Text messages through Twilio",
    fields: [],
    credentials: [
      { key: "phone_number", label: "Twilio phone number", placeholder: "+1 570 555 0100" },
      { key: "account_sid", label: "Account SID", placeholder: "AC..." },
      { key: "auth_token", label: "Auth token", placeholder: "From the Twilio console", secret: true },
    ],
  },
  {
    channel: "telegram",
    label: "Telegram",
    description: "Messages to your Telegram bot",
    fields: [],
    credentials: [{ key: "bot_token", label: "Bot token", placeholder: "From @BotFather, e.g. 123456:ABC-DEF...", secret: true }],
  },
  {
    channel: "line",
    label: "LINE",
    description: "Messages to your LINE official account",
    fields: [],
    credentials: [
      { key: "channel_secret", label: "Channel secret", placeholder: "LINE Developers → your channel → Basic settings", secret: true },
      { key: "channel_access_token", label: "Channel access token", placeholder: "LINE Developers → your channel → Messaging API", secret: true },
    ],
  },
  {
    channel: "api",
    label: "API",
    description: "Your own app sends and receives messages",
    fields: [],
    credentials: [{ key: "webhook_url", label: "Your webhook URL (agent replies are sent here)", placeholder: "https://yourapp.com/omnidesk-webhook" }],
  },
];

// Ticket field permissions for Settings → Custom roles
export const PERMISSIONS = [
  { id: "conversation_manage", label: "Manage all tickets" },
  { id: "conversation_unassigned_manage", label: "Manage unassigned tickets and their own" },
  { id: "conversation_participating_manage", label: "Manage only tickets they work on" },
  { id: "contact_manage", label: "Manage contacts" },
  { id: "report_manage", label: "See reports" },
  { id: "knowledge_base_manage", label: "Manage the Help Center" },
  { id: "order_manage", label: "Change Shopify orders (cancel, refund, address, new order)" },
];

export const channelInfo = (channel: ChannelType) => INBOX_CHANNELS.find((c) => c.channel === channel) ?? INBOX_CHANNELS[0];

export const TIMEZONES = ["Asia/Karachi", "Asia/Dubai", "Europe/London", "America/New_York"];

// The Settings pages an agent (not an administrator) may open. Every other Settings page is for administrators only
// (the backend refuses their changes too). Macros: agents keep their own personal macros there.
export const AGENT_SETTINGS_PAGES = ["/settings/macros"];

// Settings pages that are not ready yet: the sidebar marks them "Soon" and the page only says "Coming soon"
export const COMING_SOON_SETTINGS_PAGES = [
  "/settings/templates",
  "/settings/custom-attributes",
  "/settings/automation",
  "/settings/integrations",
  "/settings/data",
  "/settings/conversation-workflow", // needs ticket fields (Custom attributes) and a place on the ticket to fill them
  "/settings/security", // SAML login itself is not built yet
];
