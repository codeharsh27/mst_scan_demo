import Link from "next/link";
import type { DailyTxPoint, ExplorerStats } from "@/lib/api/blockscout";
import { formatNumber } from "@/lib/utils/format";
import { DailyTxChart } from "./DailyTxChart";

interface StatsGlassCardProps {
  stats: ExplorerStats;
  chartData: DailyTxPoint[];
  latestBlockHeight?: number | string;
}

const CARD_CLASS =
  "rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-panel-soft)] p-3.5 md:p-4 md:backdrop-blur-[var(--panel-blur)] transition-colors duration-150";

export function StatsGlassCard({
  stats,
  chartData,
  latestBlockHeight,
}: StatsGlassCardProps) {
  const newestBlock = latestBlockHeight ?? stats.total_blocks;
  const avgBlockTimeSec = ((stats.average_block_time || 3000) / 1000).toFixed(1);

  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {/* Card 1: Total blocks */}
      <Link
        href="/blocks"
        className={`group flex flex-col justify-between ${CARD_CLASS} hover:bg-[var(--bg-panel)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-link)]`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            Total blocks
          </span>
          <span className="text-[11px] font-medium text-[var(--accent-link)] opacity-0 transition-opacity group-hover:opacity-100">
            View →
          </span>
        </div>

        <div className="mt-3 md:mt-4">
          <p className="text-[24px] md:text-[32px] font-normal leading-none tracking-tight text-[var(--text-primary)] tabular-nums">
            {formatNumber(newestBlock)}
          </p>
          <p className="mt-2 md:mt-2.5 text-xs text-[var(--text-muted)] tabular-nums">
            Avg block: {avgBlockTimeSec}s
          </p>
        </div>
      </Link>

      {/* Card 2: Total transactions */}
      <Link
        href="/txs"
        className={`group flex flex-col justify-between ${CARD_CLASS} hover:bg-[var(--bg-panel)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-link)]`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            Total transactions
          </span>
          <span className="text-[11px] font-medium text-[var(--accent-link)] opacity-0 transition-opacity group-hover:opacity-100">
            View →
          </span>
        </div>

        <div className="mt-3 md:mt-4">
          <p className="text-[24px] md:text-[32px] font-normal leading-none tracking-tight text-[var(--text-primary)] tabular-nums">
            {formatNumber(stats.total_transactions)}
          </p>
          <p className="mt-2 md:mt-2.5 text-xs text-[var(--text-muted)] tabular-nums">
            Today: {formatNumber(stats.transactions_today)}
          </p>
        </div>
      </Link>

      {/* Card 3: Daily transactions (Full width on mobile/tablet, double width on desktop) */}
      <div className={`col-span-2 flex flex-col justify-between ${CARD_CLASS}`}>
        <DailyTxChart data={chartData} />
      </div>
    </div>
  );
}
