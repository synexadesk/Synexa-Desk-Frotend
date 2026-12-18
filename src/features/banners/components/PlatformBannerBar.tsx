"use client";

import { usePlatformBanners } from "../hooks/usePlatformBanners";

const STYLES = {
  info: "bg-sky-600 text-white",
  warning: "bg-amber-500 text-zinc-900",
  critical: "bg-rose-600 text-white",
} as const;

const ICONS = { info: "info", warning: "warning", critical: "error" } as const;

// A notice from the Super Admin, at the top of the app (hidden when there is none)
export function PlatformBannerBar() {
  const { banners, dismiss } = usePlatformBanners();
  if (banners.length === 0) return null;

  return (
    <div>
      {banners.map((banner) => (
        <div key={banner.id} className={`flex items-center gap-2 px-4 py-1.5 text-[12px] font-medium ${STYLES[banner.level]}`} role="status">
          <span className="material-symbols-outlined text-[16px]">{ICONS[banner.level]}</span>
          <span className="flex-1 min-w-0">{banner.message}</span>
          <button type="button" onClick={() => dismiss(banner.id)} aria-label="Close notice" className="cursor-pointer opacity-80 hover:opacity-100">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      ))}
    </div>
  );
}
