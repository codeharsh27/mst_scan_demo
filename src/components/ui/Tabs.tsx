"use client";

interface TabOption<T extends string> {
  value: T;
  label: string;
}

interface TabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
}: TabsProps<T>) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-[8px] px-3 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-link)] ${
              active
                ? "bg-[var(--chart-pill-bg)] text-[var(--chart-pill-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
