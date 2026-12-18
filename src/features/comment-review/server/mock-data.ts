// Realistic seed data used until Instagram / Facebook / TikTok APIs are connected.

import type { AiSettings, Agent, CommentPlatform, CommentStatus, RoutingRule, SocialPost } from "@/types";

export const SEED_AGENTS: Agent[] = [
  { id: "usr_alex_mercer", name: "Alex Mercer", initials: "AM", role: "admin" },
  { id: "usr_sana_iqbal", name: "Sana Iqbal", initials: "SI", role: "agent" },
  { id: "usr_usman_ali", name: "Usman Ali", initials: "UA", role: "agent" },
  { id: "usr_hira_shah", name: "Hira Shah", initials: "HS", role: "agent" },
];

export const SEED_POSTS: SocialPost[] = [
  {
    id: "post_ig_eid",
    platform: "instagram",
    caption: "Eid Collection '26 is LIVE ✨ Hand-embroidered lawn in 6 new shades. Tap to shop before it's gone!",
    thumbnailUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&q=70",
    campaign: "Eid Collection 2026",
    url: "https://instagram.com/p/eid26-launch",
    publishedAt: hoursAgo(30),
  },
  {
    id: "post_ig_hoodie",
    platform: "instagram",
    caption: "Winter drop: the Black Fleece Hoodie is back in all sizes 🖤 Limited restock.",
    thumbnailUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&q=70",
    campaign: "Winter Drop",
    url: "https://instagram.com/p/winter-hoodie",
    publishedAt: hoursAgo(54),
  },
  {
    id: "post_fb_sale",
    platform: "facebook",
    caption: "11.11 MEGA SALE — flat 40% off sitewide this weekend only. Free delivery nationwide on orders above Rs. 3,000.",
    thumbnailUrl: "https://images.unsplash.com/photo-1607083206968-13611e3d76db?w=400&q=70",
    campaign: "11.11 Mega Sale",
    url: "https://facebook.com/abcfashion/posts/1111-sale",
    publishedAt: hoursAgo(20),
  },
  {
    id: "post_fb_eid",
    platform: "facebook",
    caption: "Which colour is your Eid pick? 💚💗💛 Comment below!",
    thumbnailUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=70",
    campaign: "Eid Collection 2026",
    url: "https://facebook.com/abcfashion/posts/eid-colours",
    publishedAt: hoursAgo(40),
  },
  {
    id: "post_tt_haul",
    platform: "tiktok",
    caption: "POV: you finally got your ABC Fashion haul 📦 #unboxing #pakistanifashion",
    thumbnailUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&q=70",
    campaign: "Creator Unboxing",
    url: "https://tiktok.com/@abcfashion/video/haul",
    publishedAt: hoursAgo(12),
  },
  {
    id: "post_tt_styling",
    platform: "tiktok",
    caption: "3 ways to style one kurta 👗 which one's your fave?",
    thumbnailUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=70",
    campaign: "Winter Drop",
    url: "https://tiktok.com/@abcfashion/video/styling",
    publishedAt: hoursAgo(70),
  },
];

export const DEFAULT_RULES: RoutingRule[] = [
  { id: "rule_positive", intent: "positive", action: "public_reply", threshold: 75, platform: "all", enabled: true },
  { id: "rule_price", intent: "price", action: "public_reply", threshold: 80, platform: "all", enabled: true },
  { id: "rule_question", intent: "question", action: "escalate", threshold: 75, platform: "all", enabled: true },
  { id: "rule_order", intent: "order_issue", action: "escalate", threshold: 80, platform: "all", enabled: true },
  { id: "rule_complaint", intent: "complaint", action: "escalate", threshold: 60, platform: "all", enabled: true },
  { id: "rule_scam", intent: "scam", action: "escalate_moderate", threshold: 60, platform: "all", enabled: true },
  { id: "rule_vulgar", intent: "vulgar", action: "escalate_moderate", threshold: 60, platform: "all", enabled: true },
  { id: "rule_unclear", intent: "unclear", action: "needs_review", threshold: 0, platform: "all", enabled: true },
];

export const DEFAULT_SETTINGS: AiSettings = {
  minConfidence: 60,
  blockedTopics: ["lawsuit", "legal action", "consumer court", "politics"],
  tone: "friendly",
};

export interface SeedComment {
  id: string;
  platform: CommentPlatform;
  postId: string;
  handle: string;
  name: string;
  body: string;
  minutesAgo: number;
  /** Override the AI-routed status to simulate later human work. */
  status?: CommentStatus;
  humanReply?: string;
  assigneeId?: string;
  followUp?: string;
  resolved?: boolean;
  note?: string;
}

export const SEED_COMMENTS: SeedComment[] = [
  { id: "cmt_001", platform: "instagram", postId: "post_ig_eid", handle: "zoya.malik", name: "Zoya Malik", body: "Absolutely gorgeous collection 😍 love the mint one!", minutesAgo: 3 },
  { id: "cmt_002", platform: "instagram", postId: "post_ig_eid", handle: "ayesha_k", name: "Ayesha Khan", body: "Price of the peach suit please? How much for 3 piece?", minutesAgo: 6 },
  { id: "cmt_003", platform: "instagram", postId: "post_ig_eid", handle: "hamza.tariq", name: "Hamza Tariq", body: "Where is my order #4821? Still not received and tracking hasn't updated in 4 days", minutesAgo: 9, followUp: "Hello?? Anyone? Need an update on my order." },
  { id: "cmt_004", platform: "instagram", postId: "post_ig_hoodie", handle: "free.followers.now", name: "Growth Bot", body: "Get 10k FREE followers instantly 🚀 click bit.ly/grow-fast and earn money from home", minutesAgo: 12 },
  { id: "cmt_005", platform: "facebook", postId: "post_fb_sale", handle: "ali.raza.92", name: "Ali Raza", body: "Worst experience ever. Received a torn shirt and nobody replies. Totally disappointed, never ordering again.", minutesAgo: 15, assigneeId: "usr_sana_iqbal", note: "Customer has order #4790 — damaged item. Arrange exchange." },
  { id: "cmt_006", platform: "facebook", postId: "post_fb_sale", handle: "bilal.s", name: "Bilal Siddiqui", body: "Is the 40% off available on the hoodies too? Do you have size XL?", minutesAgo: 19 },
  { id: "cmt_007", platform: "tiktok", postId: "post_tt_haul", handle: "dua.styles", name: "Dua Fatima", body: "obsessed with this haul 🔥🔥 the quality looks amazing", minutesAgo: 22 },
  { id: "cmt_008", platform: "tiktok", postId: "post_tt_haul", handle: "user88231", name: "user88231", body: "hmm", minutesAgo: 25 },
  { id: "cmt_009", platform: "tiktok", postId: "post_tt_haul", handle: "troll.king", name: "Troll King", body: "shut up this is so stupid, idiots selling crap", minutesAgo: 31 },
  { id: "cmt_010", platform: "facebook", postId: "post_fb_eid", handle: "sara.ahmed", name: "Sara Ahmed", body: "Pink one for sure 💗 beautiful colours!", minutesAgo: 38 },
  { id: "cmt_011", platform: "instagram", postId: "post_ig_eid", handle: "maria.b", name: "Maria Baig", body: "If this isn't delivered before Eid I'll take legal action, already paid!", minutesAgo: 44 },
  { id: "cmt_012", platform: "instagram", postId: "post_ig_hoodie", handle: "omar.f", name: "Omar Farooq", body: "Restock in medium when? 🙏", minutesAgo: 52 },
  { id: "cmt_013", platform: "facebook", postId: "post_fb_sale", handle: "nida.h", name: "Nida Hussain", body: "My parcel was delivered to the wrong address, order #4877. Courier says delivered but I didn't get it", minutesAgo: 61, status: "resolved", humanReply: "So sorry Nida! We've raised a claim with TCS and sent a replacement — we'll message you the tracking number.", assigneeId: "usr_usman_ali", resolved: true },
  { id: "cmt_014", platform: "tiktok", postId: "post_tt_styling", handle: "kiran.styles", name: "Kiran Javed", body: "Look 2 is perfect 😍", minutesAgo: 75 },
  { id: "cmt_015", platform: "tiktok", postId: "post_tt_styling", handle: "crypto.queen", name: "Crypto Queen", body: "DM me to earn $500 daily with bitcoin trading 💰 t.me/cryptoq", minutesAgo: 83, status: "deleted" },
  { id: "cmt_016", platform: "instagram", postId: "post_ig_eid", handle: "fatima.z", name: "Fatima Zahid", body: "Kitne ka hai yeh? price batado", minutesAgo: 96 },
  { id: "cmt_017", platform: "facebook", postId: "post_fb_eid", handle: "hassan.m", name: "Hassan Mir", body: "Green 💚", minutesAgo: 110, status: "resolved", resolved: true },
  { id: "cmt_018", platform: "instagram", postId: "post_ig_hoodie", handle: "rude.guy", name: "Rude Guy", body: "wtf is this pricing, stupid", minutesAgo: 128, status: "hidden", assigneeId: "usr_hira_shah" },
  { id: "cmt_019", platform: "facebook", postId: "post_fb_sale", handle: "imran.k", name: "Imran Khalid", body: "Fake sale. Prices were increased before the discount. Fraud.", minutesAgo: 150 },
  { id: "cmt_020", platform: "tiktok", postId: "post_tt_haul", handle: "mehak.r", name: "Mehak Riaz", body: "Do you deliver to Quetta? Is COD available?", minutesAgo: 180 },
  { id: "cmt_021", platform: "instagram", postId: "post_ig_eid", handle: "rabia.n", name: "Rabia Noor", body: "Mashallah so pretty, thank you for the quick delivery last time ❤️", minutesAgo: 240 },
  { id: "cmt_022", platform: "facebook", postId: "post_fb_sale", handle: "usman.t", name: "Usman Tahir", body: "ok", minutesAgo: 320, status: "new" },
  { id: "cmt_023", platform: "instagram", postId: "post_ig_hoodie", handle: "zara.ahmed", name: "Zara Ahmed", body: "Wanted to exchange my hoodie for a smaller size, order #4802, how do I return it?", minutesAgo: 410, status: "new" },
  { id: "cmt_024", platform: "tiktok", postId: "post_tt_styling", handle: "anam.k", name: "Anam K", body: "What about the politics of these brands though", minutesAgo: 520 },
  { id: "cmt_025", platform: "facebook", postId: "post_fb_eid", handle: "sobia.w", name: "Sobia Waheed", body: "Ordered yellow but received a different shade, quite disappointed with the quality", minutesAgo: 1440, assigneeId: "usr_usman_ali" },
  { id: "cmt_026", platform: "instagram", postId: "post_ig_eid", handle: "adeel.r", name: "Adeel Rana", body: "Best brand in Pakistan 👏 awesome stitching", minutesAgo: 2880 },
];

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3_600_000).toISOString();
}
