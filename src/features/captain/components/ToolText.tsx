import { splitToolLinks } from "../lib/tools";

// Shows scenario instructions with tool links as purple "@Tool" chips
export function ToolText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`whitespace-pre-wrap ${className}`}>
      {splitToolLinks(text).map((part, i) =>
        part.toolId ? (
          <span key={i} className="px-1 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium" title={`Tool: ${part.toolId}`}>
            @{part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </p>
  );
}
