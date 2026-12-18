"use client";

// The notices a Super Admin wrote (Super Admin → Platform banners), shown at the top of the app.
//   GET /platform-banners → the ones showing right now

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

export interface PlatformBanner {
  id: string;
  message: string;
  level: "info" | "warning" | "critical";
}

const DISMISSED_KEY = "omnidesk:dismissed-banners";

const readDismissed = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(DISMISSED_KEY) ?? "[]");
  } catch {
    return [];
  }
};

/** Banners to show, minus the ones this person closed (until the browser tab is closed) */
export function usePlatformBanners() {
  const { data } = useQuery({
    queryKey: ["platform-banners"],
    queryFn: () => apiRequest<PlatformBanner[]>("/platform-banners"),
    refetchInterval: 5 * 60_000,
  });
  const [dismissed, setDismissed] = useState<string[]>([]);
  useEffect(() => setDismissed(readDismissed()), []);

  const dismiss = (id: string) => {
    const next = [...dismissed, id];
    setDismissed(next);
    try {
      sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    } catch {}
  };

  return { banners: (data ?? []).filter((b) => !dismissed.includes(b.id)), dismiss };
}
