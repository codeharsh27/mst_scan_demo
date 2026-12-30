import type { ReactNode } from "react";

interface TooltipProps {
  content: string;
  children: ReactNode;
}

export function Tooltip({ content, children }: TooltipProps) {
  return (
    <span className="group/tip relative inline-flex items-center">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--tooltip-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--tooltip-text)] opacity-0 shadow-md transition-opacity duration-150 group-hover/tip:opacity-100"
      >
        {content}
      </span>
    </span>
  );
}
