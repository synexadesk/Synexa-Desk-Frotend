"use client";

import React from "react";

export function PlatformHero() {
  return (
    <section className="w-full lg:w-[58%] xl:w-[60%] flex flex-col justify-between p-4 sm:p-5 lg:p-5 xl:p-7 relative h-full lg:max-h-screen overflow-hidden">
      <div className="w-full max-w-5xl xl:max-w-6xl mx-auto flex flex-col h-full justify-between gap-2.5 lg:gap-3.5 xl:gap-5">
        {/* Top Header & Hero Headline */}
        <div className="flex flex-col items-start gap-1.5 shrink-0">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-surface-container-high shadow-sm border border-outline-variant/20">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="font-label-sm text-[10px] uppercase tracking-widest text-primary font-semibold">
              OUR PLATFORM
            </span>
          </div>

          {/* Headline & Tagline */}
          <div className="space-y-1 max-w-xl">
            <h1 className="text-lg sm:text-xl lg:text-[22px] xl:text-[25px] font-bold text-on-surface tracking-tight leading-tight">
              Manage all your stores in one unified customer support platform.
            </h1>
            <p className="text-xs lg:text-[13px] text-on-surface-variant max-w-lg leading-relaxed">
              Centralize omnichannel communications, streamline merchant workflows, and achieve sub-second SLA resolution rates across every storefront.
            </p>
          </div>
        </div>

        {/* Sub-layout: 2 Columns (Feature Cards & Fit-to-screen Mobile Phone Mockup) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-center my-auto flex-1 min-h-0">
          {/* Left Column: Feature Cards (lg:col-span-5 xl:col-span-5) */}
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col gap-2.5 xl:gap-3">
            {/* Card 01: Unified Inbox */}
            <div className="group relative rounded-xl p-3 sm:p-3.5 xl:p-4 bg-surface-container shadow-md transition-all duration-300 hover:bg-surface-container-high border border-outline-variant/20">
              <div className="flex items-start gap-3">
                <div className="w-8.5 h-8.5 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined text-[19px]">all_inbox</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-headline-sm text-[13px] sm:text-sm text-on-surface font-semibold">
                      01. Unified Inbox
                    </span>
                    <span className="font-code-sm text-[10px] px-1.5 py-0.5 rounded bg-surface-container-lowest text-primary">
                      v2.4
                    </span>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                    All customer conversations across WhatsApp, Instagram, Messenger, TikTok &amp; Web chat in one view.
                  </p>
                </div>
              </div>

              {/* Sparkline Metric Accent Inside Card */}
              <div className="mt-2 pt-1.5 flex items-center justify-between bg-surface-container-low px-2 py-1 rounded-lg">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                  <span className="font-code-sm text-[10px] text-on-surface-variant">
                    Live Sync Active
                  </span>
                </div>
                <div className="flex items-center gap-1 text-primary">
                  <span className="font-code-sm text-[10px] font-semibold">99.98%</span>
                  <span className="material-symbols-outlined text-[12px]">trending_up</span>
                </div>
              </div>
            </div>

            {/* Card 02: Store Management */}
            <div className="group relative rounded-xl p-3 sm:p-3.5 xl:p-4 bg-surface-container shadow-md transition-all duration-300 hover:bg-surface-container-high border border-outline-variant/20">
              <div className="flex items-start gap-3">
                <div className="w-8.5 h-8.5 rounded-lg bg-surface-container-highest flex items-center justify-center text-tertiary shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined text-[19px]">storefront</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-headline-sm text-[13px] sm:text-sm text-on-surface font-semibold">
                      02. Store Management
                    </span>
                    <span className="font-code-sm text-[10px] px-1.5 py-0.5 rounded bg-surface-container-lowest text-tertiary">
                      Multi-tenant
                    </span>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                    Seamless switching and synchronized catalog data across multiple Shopify stores.
                  </p>
                </div>
              </div>

              {/* Store Switcher Mini-preview */}
              <div className="mt-2 pt-1.5 flex items-center gap-2 bg-surface-container-low px-2 py-1 rounded-lg overflow-hidden">
                <div className="flex -space-x-1.5 items-center shrink-0">
                  <div className="w-4 h-4 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-[9px] font-bold">
                    A
                  </div>
                  <div className="w-4 h-4 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center text-[9px] font-bold">
                    B
                  </div>
                  <div className="w-4 h-4 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center text-[9px] font-bold">
                    C
                  </div>
                </div>
                <span className="font-code-sm text-[10px] text-on-surface-variant truncate">
                  Connected: 14 Global Shopify Accounts
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Mobile Phone Mockup Perfectly Sized & Centered within Viewport (lg:col-span-7 xl:col-span-7) */}
          <div className="lg:col-span-7 xl:col-span-7 flex justify-center items-center h-full max-h-full py-1">
            <div className="relative h-[min(440px,calc(100vh-230px))] sm:h-[min(470px,calc(100vh-230px))] lg:h-[min(460px,calc(100vh-220px))] xl:h-[min(510px,calc(100vh-210px))] 2xl:h-[min(550px,calc(100vh-200px))] max-h-[calc(100vh-220px)] aspect-[9/16] bg-gradient-to-b from-white/30 via-zinc-700/60 to-white/20 rounded-[28px] sm:rounded-[32px] xl:rounded-[36px] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9),0_0_35px_rgba(128,131,255,0.18)] p-[2px] border border-white/25 ring-1 ring-black/90 shrink-0">
              
              {/* Phone Screen Chassis with Edge-to-Edge Display */}
              <div className="w-full h-full bg-black rounded-[26px] sm:rounded-[30px] xl:rounded-[34px] overflow-hidden flex flex-col relative z-20">
                {/* Video playing in continuous loop without sound */}
                <video
                  src="/videos/preview.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Left Panel Footer Note */}
        <div className="pt-0.5 flex items-center justify-between font-label-sm text-[11px] text-on-surface-variant/80 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px] text-primary">verified_user</span>
            <span>SOC2 Type II &amp; GDPR Certified Architecture</span>
          </div>
          <span className="font-code-sm text-[11px]">v4.18.2-cloud</span>
        </div>
      </div>
    </section>
  );
}
