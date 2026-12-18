"use client";

import { useState } from "react";

export const STATUS_DOT = { online: "bg-emerald-500", busy: "bg-amber-500", offline: "bg-zinc-400" };

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  status?: keyof typeof STATUS_DOT;
  size?: number;
}

// Photo (or initials if there is none / it fails to load) + a small status dot
export function UserAvatar({ name, avatarUrl, status, size = 28 }: UserAvatarProps) {
  const [broken, setBroken] = useState(false);
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <span className="relative flex-shrink-0" style={{ width: size, height: size }}>
      {avatarUrl && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt={name} onError={() => setBroken(true)} className="w-full h-full rounded-full object-cover ring-1 ring-theme-border-rim" />
      ) : (
        <span className="w-full h-full rounded-full bg-theme-subtle ring-1 ring-theme-border-rim flex items-center justify-center font-bold text-theme-text-primary" style={{ fontSize: size * 0.38 }}>
          {initials}
        </span>
      )}
      {status && <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ring-2 ring-theme-panel ${STATUS_DOT[status]}`} title={status} />}
    </span>
  );
}
