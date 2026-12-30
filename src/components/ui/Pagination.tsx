"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Select } from "@/components/ui/FormControls";

interface PaginationProps {
  page: number;
  pageSize: 25 | 50 | 100;
  onPageSizeChange: (size: 25 | 50 | 100) => void;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  totalLabel?: string;
  loading?: boolean;
}

export function Pagination({
  page,
  pageSize,
  onPageSizeChange,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  totalLabel,
  loading = false,
}: PaginationProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)]">
      <div className="flex items-center gap-2">
        <span>Rows per page:</span>
        <Select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) =>
            onPageSizeChange(Number(e.target.value) as 25 | 50 | 100)
          }
          className="h-8 text-xs"
        >
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </Select>
        {totalLabel && <span className="ml-2 hidden sm:inline">{totalLabel}</span>}
      </div>

      <div className="flex items-center gap-2">
        <span className="tabular-nums">Page {page}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!hasPrev || loading}
            onClick={onPrev}
            aria-label="Previous page"
            className="inline-flex min-h-[44px] md:min-h-0 md:h-8 items-center gap-1 rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] px-3 md:px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:pointer-events-none disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            disabled={!hasNext || loading}
            onClick={onNext}
            aria-label="Next page"
            className="inline-flex min-h-[44px] md:min-h-0 md:h-8 items-center gap-1 rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] px-3 md:px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:pointer-events-none disabled:opacity-45"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
