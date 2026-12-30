import { Suspense } from "react";
import { cookies } from "next/headers";
import { StatsGlassCard } from "@/components/home/StatsGlassCard";
import { LatestBlocks } from "@/components/home/LatestBlocks";
import { LatestTxns } from "@/components/home/LatestTxns";
import { HeroBanner } from "@/components/home/HeroBanner";
import { getExplorerHomeData } from "@/lib/api/fetchExplorer";
import { NETWORK_COOKIE_NAME, parseNetwork } from "@/lib/network";
import { formatNumber } from "@/lib/utils/format";
import {
  FALLBACK_BLOCKS,
  FALLBACK_CHART,
  FALLBACK_STATS,
  FALLBACK_TXS,
} from "@/lib/api/blockscout";

function DashboardContent({
  stats,
  blocks,
  transactions,
  chartData,
  isLive,
  networkLabel,
}: {
  stats: typeof FALLBACK_STATS;
  blocks: typeof FALLBACK_BLOCKS;
  transactions: typeof FALLBACK_TXS;
  chartData: typeof FALLBACK_CHART;
  isLive: boolean;
  networkLabel: string;
}) {
  const avgBlockTimeSec = ((stats.average_block_time || 3000) / 1000).toFixed(1);
  const gasGwei = stats.gas_prices?.average ?? 1;
  const latestBlockHeight = blocks[0]?.height ?? stats.total_blocks;

  return (
    <main className="w-full flex-1 px-3 pb-4 pt-2 md:px-6 md:pb-6">
      {/* Title + Plain-Text Metrics Line */}
      <div className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[28px]">
          The MST Blockchain Explorer
        </h1>

        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <div className="inline-flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isLive
                  ? "bg-[var(--status-success)]"
                  : "bg-[var(--status-pending)]"
              }`}
            />
            <span>{isLive ? `${networkLabel} Live` : "Snapshot data"}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
            <span>
              Gas:{" "}
              <strong className="font-medium text-[var(--text-primary)]">
                {gasGwei} Gwei
              </strong>
            </span>
            <span>
              Avg block time:{" "}
              <strong className="font-medium text-[var(--text-primary)]">
                {avgBlockTimeSec}s
              </strong>
            </span>
            <span>
              Addresses:{" "}
              <strong className="font-medium text-[var(--text-primary)]">
                {formatNumber(stats.total_addresses)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Hero Window: 140px on mobile, 240px on >= 768px (switches by network) */}
      <HeroBanner />

      {/* Row 1: no overlap on mobile (< 768px), overlaps hero's lower edge on >= 768px */}
      <div className="relative z-10 mt-3 md:-mt-14">
        <StatsGlassCard
          stats={stats}
          chartData={chartData}
          latestBlockHeight={latestBlockHeight}
        />
      </div>

      {/* Row 2: Latest transactions (2/3) | Latest blocks (1/3), 8px gap */}
      <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8">
          <LatestTxns transactions={transactions} />
        </div>
        <div className="lg:col-span-4">
          <LatestBlocks blocks={blocks} />
        </div>
      </div>
    </main>
  );
}

async function ExplorerDashboard() {
  const cookieStore = await cookies();
  const network = parseNetwork(cookieStore.get(NETWORK_COOKIE_NAME)?.value);
  const { stats, blocks, transactions, chartData, isLive } =
    await getExplorerHomeData();

  return (
    <DashboardContent
      stats={stats}
      blocks={blocks}
      transactions={transactions}
      chartData={chartData}
      isLive={isLive}
      networkLabel={network === "testnet" ? "MST Testnet" : "MST Mainnet"}
    />
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense
        fallback={
          <DashboardContent
            stats={FALLBACK_STATS}
            blocks={FALLBACK_BLOCKS}
            transactions={FALLBACK_TXS}
            chartData={FALLBACK_CHART}
            isLive={false}
            networkLabel="MST Mainnet"
          />
        }
      >
        <ExplorerDashboard />
      </Suspense>
    </>
  );
}
