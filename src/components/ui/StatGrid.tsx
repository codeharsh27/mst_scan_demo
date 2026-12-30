import Link from "next/link";

export interface StatItem {
  label: string;
  value: string;
  href?: string;
}

export function StatGrid({ items }: { items: StatItem[] }) {
  const colsClass = items.length === 6 ? "sm:grid-cols-3" : "sm:grid-cols-4";

  return (
    <div className={`grid grid-cols-2 gap-2 ${colsClass}`}>
      {items.map((item) => {
        const content = (
          <div className="rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-panel)] px-3.5 py-3 md:px-4 md:py-3.5 md:backdrop-blur-[16px] transition-colors duration-150">
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">
              {item.label}
            </p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              {item.value}
            </p>
          </div>
        );

        return item.href ? (
          <Link key={item.label} href={item.href} className="block hover:opacity-95">
            {content}
          </Link>
        ) : (
          <div key={item.label}>{content}</div>
        );
      })}
    </div>
  );
}
