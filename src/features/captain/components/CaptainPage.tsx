import { CaptainHeader } from "./CaptainHeader";
import { RequireAssistant } from "./RequireAssistant";

const WIDTHS = { narrow: "max-w-3xl", wide: "max-w-5xl" };

// Layout of every Captain page: header (assistant switcher + title), then the page content.
// Content only shows when an assistant exists. width="full" = edge to edge, full height (Playground).
export function CaptainPage({ title, width = "wide", children }: { title: string; width?: "narrow" | "wide" | "full"; children: React.ReactNode }) {
  return (
    <div className="h-full flex flex-col">
      <CaptainHeader title={title} />
      {width === "full" ? (
        <div className="flex-1 min-h-0">
          <RequireAssistant>{children}</RequireAssistant>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className={`${WIDTHS[width]} mx-auto p-5 space-y-4`}>
            <RequireAssistant>{children}</RequireAssistant>
          </div>
        </div>
      )}
    </div>
  );
}
