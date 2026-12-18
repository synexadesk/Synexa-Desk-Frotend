import { PAGE_SIZE } from "../constants";

// "Showing 1-25 of 60   ‹ 1 / 3 ›" — hidden when everything fits on one page
export function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages <= 1) return null;

  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="flex items-center justify-between pt-2 text-[11.5px] text-theme-text-muted">
      <span>
        Showing {from}-{to} of {total}
      </span>
      <div className="flex items-center gap-1">
        <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} className="w-7 h-7 rounded-lg border border-theme-border-rim disabled:opacity-40 cursor-pointer">
          ‹
        </button>
        <span className="px-2">
          {page} / {pages}
        </span>
        <button type="button" disabled={page === pages} onClick={() => onChange(page + 1)} className="w-7 h-7 rounded-lg border border-theme-border-rim disabled:opacity-40 cursor-pointer">
          ›
        </button>
      </div>
    </div>
  );
}
