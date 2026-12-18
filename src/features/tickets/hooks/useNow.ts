"use client";

import { useEffect, useState } from "react";

// Current time, refreshed every 30 seconds.
// It is null on the server so time text only renders in the browser (no hydration errors).
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  return now;
}
