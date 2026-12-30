import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatGrid } from "@/components/ui/StatGrid";
import { Skeleton } from "@/components/ui/States";
import { DailyTxChart } from "@/components/home/DailyTxChart";
import { getExplorerHomeData } from "@/lib/api/fetchExplorer";
import { formatNumber } from "@/lib/utils/format";

async function StatsContent() {
  const { stats, chartData } = await getExplorerHomeData();
  const avgBlockTime = ((stats.average_block_time || 3000) / 1000).toFixed(1);

  return (
    <div className="space-y-4">
      <StatGrid
        items={[
          { label: "Total Blocks", value: formatNumber(stats.total_blocks), href: "/blocks" },
          { label: "Total Transactions", value: formatNumber(stats.total_transactions), href: "/txs" },
          { label: "Total Addresses", value: formatNumber(stats.total_addresses), href: "/accounts" },
          { label: "Average Block Time", value: `${avgBlockTime}s` },
          { label: "Transactions Today", value: formatNumber(stats.transactions_today) },
          { label: "Average Gas Price", value: `${stats.gas_prices?.average ?? 1.0} Gwei`, href: "/gas-tracker" },
        ]}
      />

      <Panel className="p-5">
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Daily Transaction History
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Daily transaction volume over recent MST Mainnet epochs
          </p>
        </div>
        <DailyTxChart data={chartData} />
      </Panel>
    </div>
  );
}

export default function StatsPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Network Analytics"
          description="Real-time MST Mainnet metrics and transaction charts"
          breadcrumb="Charts & stats"
        />
        <Suspense
          fallback={
            <Panel className="p-6 space-y-3">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-32 w-full" />
            </Panel>
          }
        >
          <StatsContent />
        </Suspense>
      </main>
    </>
  );
}
