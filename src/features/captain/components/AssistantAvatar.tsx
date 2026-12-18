import type { Assistant } from "@/types";

// Assistant picture, or its first letter in a green circle
export function AssistantAvatar({ assistant, size = 24 }: { assistant: Pick<Assistant, "name" | "avatarUrl">; size?: number }) {
  if (assistant.avatarUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={assistant.avatarUrl} alt="" style={{ width: size, height: size }} className="rounded-md object-cover flex-shrink-0" />;
  }
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      className="rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center flex-shrink-0"
    >
      {assistant.name.charAt(0).toUpperCase()}
    </span>
  );
}
