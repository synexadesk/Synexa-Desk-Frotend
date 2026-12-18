"use client";

import { ChannelType } from "@/types";

interface ChannelIconProps {
  channel: ChannelType;
  className?: string;
  size?: number;
}

export function ChannelIcon({ channel, className = "w-3.5 h-3.5", size = 14 }: ChannelIconProps) {
  switch (channel) {
    case "instagram":
      return (
        <div
          className={`${className} rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm`}
          title="Instagram Direct"
        >
          <span className="material-symbols-outlined text-[9px]">photo_camera</span>
        </div>
      );
    case "facebook":
      return (
        <div
          className={`${className} rounded-full bg-[#1877F2] flex items-center justify-center text-white flex-shrink-0 shadow-sm`}
          title="Facebook"
        >
          <span className="text-[9px] font-bold leading-none">f</span>
        </div>
      );
    case "tiktok":
      return (
        <div
          className={`${className} rounded-full bg-zinc-950 ring-1 ring-cyan-400/60 flex items-center justify-center text-white flex-shrink-0 shadow-sm`}
          title="TikTok"
        >
          <span className="material-symbols-outlined text-[9px]">music_note</span>
        </div>
      );
    case "whatsapp":
      return (
        <div
          className={`${className} rounded-full bg-emerald-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm`}
          title="WhatsApp"
        >
          <span className="material-symbols-outlined text-[9px]">call</span>
        </div>
      );
    case "shopify":
      return (
        <div
          className={`${className} rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 shadow-sm`}
          title="Shopify Chat"
        >
          <span className="material-symbols-outlined text-[9px]">shopping_bag</span>
        </div>
      );
    case "messenger":
      return (
        <div
          className={`${className} rounded-full bg-blue-500 flex items-center justify-center text-white flex-shrink-0 shadow-sm`}
          title="Facebook Messenger"
        >
          <span className="material-symbols-outlined text-[9px]">chat</span>
        </div>
      );
    case "web":
      return (
        <div
          className={`${className} rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center flex-shrink-0 shadow-sm`}
          title="Shopify Web Widget"
        >
          <span className="material-symbols-outlined text-[9px]">language</span>
        </div>
      );
    case "sms":
      return (
        <div className={`${className} rounded-full bg-teal-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm`} title="SMS">
          <span className="material-symbols-outlined text-[9px]">sms</span>
        </div>
      );
    case "telegram":
      return (
        <div className={`${className} rounded-full bg-sky-500 flex items-center justify-center text-white flex-shrink-0 shadow-sm`} title="Telegram">
          <span className="material-symbols-outlined text-[9px]">send</span>
        </div>
      );
    case "line":
      return (
        <div className={`${className} rounded-full bg-green-500 flex items-center justify-center text-white flex-shrink-0 shadow-sm`} title="LINE">
          <span className="material-symbols-outlined text-[9px]">chat</span>
        </div>
      );
    case "api":
      return (
        <div className={`${className} rounded-full bg-violet-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm`} title="API">
          <span className="material-symbols-outlined text-[9px]">api</span>
        </div>
      );
    default:
      return (
        <div
          className={`${className} rounded-full bg-zinc-700 flex items-center justify-center text-white flex-shrink-0 shadow-sm`}
          title="Email"
        >
          <span className="material-symbols-outlined text-[9px]">mail</span>
        </div>
      );
  }
}
