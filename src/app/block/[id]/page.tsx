import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Tag } from "@/components/ui/StatusAndTag";
import { Address, Hash } from "@/components/ui/AddressAndHash";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { LatestTxns } from "@/components/home/LatestTxns";
import { getBlockDetail, getBlockTransactions } from "@/lib/api/fetchExplorer";
import { formatMstc, formatNumber } from "@/lib/utils/format";

async function BlockDetailContent({ id }: { id: string }) {
  const [block, txs] = await Promise.all([
    getBlockDetail(id),
    getBlockTransactions(id),
  ]);

  if (!block) {
    return (
      <Panel className="p-6">
        <EmptyState
          title={`Block #${id} not found`}
          description="This block was not found or the MST Mainnet node is temporarily unreachable."
        />
      </Panel>
    );
  }

  const rewardWei = block.rewards?.[0]?.reward ?? "0";

  const rows = [
    {
      label: "Block Height",
      value: (
        <span className="font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums">
          #{block.height}
        </span>
      ),
    },
    {
      label: "Timestamp",
      value: (
        <span className="text-xs text-[var(--text-primary)]">
          <RelativeTime timestamp={block.timestamp} />{" "}
          <span className="text-[var(--text-secondary)]">({block.timestamp})</span>
        </span>
      ),
    },
    {
      label: "Transactions",
      value: <Tag>{block.transaction_count ?? 0} transactions</Tag>,
    },
    {
      label: "Validated By",
      value: <Address address={block.miner?.hash ?? ""} start={20} end={8} />,
    },
    {
      label: "Block Reward",
      value: (
        <span className="text-xs font-medium text-[var(--text-primary)] tabular-nums">
          {formatMstc(rewardWei, 5)}
        </span>
      ),
    },
    {
      label: "Gas Used / Limit",
      value: (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {formatNumber(block.gas_used ?? "0")} / {formatNumber(block.gas_limit ?? "0")}
        </span>
      ),
    },
    {
      label: "Size",
      value: (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {block.size ? `${formatNumber(block.size)} bytes` : "—"}
        </span>
      ),
    },
    {
      label: "Block Hash",
      value: (
        <Hash hash={block.hash} href={`/block/${block.height}`} start={20} end={8} />
      ),
    },
    ...(block.parent_hash
      ? [
          {
            label: "Parent Hash",
            value: (
              <Link
                href={`/block/${Math.max(0, block.height - 1)}`}
                className="break-all font-mono text-xs font-medium text-[var(--accent-hash)] hover:underline"
              >
                {block.parent_hash}
              </Link>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <Panel className="p-5">
        <div className="divide-y divide-[var(--border-subtle)]">
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 gap-1.5 py-3 text-xs sm:grid-cols-12 sm:gap-4"
            >
              <div className="font-medium text-[var(--text-secondary)] sm:col-span-3">
                {row.label}
              </div>
              <div className="sm:col-span-9">{row.value}</div>
            </div>
          ))}
        </div>
      </Panel>

      {txs.length > 0 && <LatestTxns transactions={txs} />}
    </div>
  );
}

async function BlockDetailLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BlockDetailContent id={id} />;
}

export default function BlockDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader title="Block Details" breadcrumb="Block" />
        <Suspense
          fallback={
            <Panel className="p-6 space-y-3">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-32 w-full" />
            </Panel>
          }
        >
          <BlockDetailLoader params={params} />
        </Suspense>
      </main>
    </>
  );
}
