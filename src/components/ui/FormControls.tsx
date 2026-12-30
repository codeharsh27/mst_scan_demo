import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`min-h-[44px] md:min-h-0 md:h-9 w-full rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--bg-surface)] px-3 text-base md:text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus:border-[var(--accent-link)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-link)]/25 ${className}`}
      {...props}
    />
  );
}

export function Select({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`min-h-[44px] md:min-h-0 md:h-8 rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] px-2.5 py-1 text-base md:text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 focus:border-[var(--accent-link)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-link)]/25 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
