"use client";

import { useId } from "react";
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from "lucide-react";

export const PAGE_SIZES = [5, 10, 20, 50];
export const DEFAULT_PAGE_SIZE = 5;

// Page list with ellipsis: [1, "…", 4, 5, 6, "…", 20] style.
export function pageItems(current, total) {
  const cur = Math.min(Math.max(1, current), Math.max(1, total));
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = [...new Set([1, 2, cur - 1, cur, cur + 1, total - 1, total].filter((n) => n >= 1 && n <= total))].sort((a, b) => a - b);
  const out = [];
  keep.forEach((n, i) => {
    if (i > 0 && n - keep[i - 1] > 1) out.push("ellipsis");
    out.push(n);
  });
  return out;
}

const BTN = "inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border px-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40";

export default function Pagination({
  page, totalPages, totalItems, pageSize,
  onPageChange, onPageSizeChange,
  noun = "requests", disabled = false,
}) {
  const selectId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const total = Math.max(0, totalItems || 0);
  const pages = Math.max(1, totalPages || 1);
  const current = Math.min(Math.max(1, page || 1), pages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(total, current * pageSize);
  const go = (next) => { if (!disabled) onPageChange?.(Math.min(Math.max(1, next), pages)); };

  const btnCls = (active) =>
    `${BTN} ${active ? "border-transparent bg-[#8D263D] text-white shadow-sm" : "border-[#DCE3EA] bg-white text-[#172B45] hover:border-[#8D263D] hover:text-[#8D263D]"}`;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-sm font-semibold text-[#46536A]" aria-live="polite">
          Showing <span className="font-extrabold text-[#172B45]">{from} to {to}</span> of <span className="font-extrabold text-[#172B45]">{total}</span> {noun}
        </p>
        {onPageSizeChange && (
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#46536A]">
            <label htmlFor={`page-size-${selectId}`}>Per page</label>
            <select
              id={`page-size-${selectId}`}
              value={pageSize}
              disabled={disabled}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-[#DCE3EA] bg-white px-2 py-1.5 text-sm font-bold text-[#172B45] outline-none transition focus:border-[#8D263D] disabled:opacity-50"
              aria-label="Records per page"
            >
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </span>
        )}
      </div>

      {pages > 1 && (
        <nav className="flex flex-wrap items-center gap-1.5" aria-label="Pages">
          <button type="button" className={btnCls(false)} disabled={disabled || current <= 1} onClick={() => go(1)} aria-label="First page" title="First page">
            <ChevronsLeft size={17} />
          </button>
          <button type="button" className={btnCls(false)} disabled={disabled || current <= 1} onClick={() => go(current - 1)} aria-label="Previous page" title="Previous page">
            <ChevronLeft size={17} />
          </button>
          {pageItems(current, pages).map((item, i) =>
            item === "ellipsis" ? (
              <span key={`e-${i}`} className="px-1 text-sm font-bold text-[#596579]" aria-hidden="true">…</span>
            ) : (
              <button
                key={item}
                type="button"
                className={btnCls(item === current)}
                disabled={disabled}
                onClick={() => go(item)}
                aria-label={`Page ${item}`}
                aria-current={item === current ? "page" : undefined}
              >
                {item}
              </button>
            )
          )}
          <button type="button" className={btnCls(false)} disabled={disabled || current >= pages} onClick={() => go(current + 1)} aria-label="Next page" title="Next page">
            <ChevronRight size={17} />
          </button>
          <button type="button" className={btnCls(false)} disabled={disabled || current >= pages} onClick={() => go(pages)} aria-label="Last page" title="Last page">
            <ChevronsRight size={17} />
          </button>
        </nav>
      )}
    </div>
  );
}
