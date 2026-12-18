// A round avatar with the person's initials ("Tarajean Lewis" → "TL") in a soft colour that stays the same for that name
const COLORS = [
  "bg-orange-200 text-orange-900 dark:bg-orange-500/25 dark:text-orange-200",
  "bg-emerald-200 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-200",
  "bg-sky-200 text-sky-900 dark:bg-sky-500/25 dark:text-sky-200",
  "bg-violet-200 text-violet-900 dark:bg-violet-500/25 dark:text-violet-200",
  "bg-rose-200 text-rose-900 dark:bg-rose-500/25 dark:text-rose-200",
  "bg-zinc-200 text-zinc-800 dark:bg-zinc-500/25 dark:text-zinc-200",
];

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function InitialsAvatar({ name, size = 32 }: { name: string; size?: number }) {
  const colour = COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length];
  return (
    <span
      className={`flex-shrink-0 rounded-full flex items-center justify-center font-semibold ${colour}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}
