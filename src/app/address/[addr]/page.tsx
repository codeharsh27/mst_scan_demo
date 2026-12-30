import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatGrid } from "@/components/ui/StatGrid";
import { Tag } from "@/components/ui/StatusAndTag";
import { Address } from "@/components/ui/AddressAndHash";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { LatestTxns } from "@/components/home/LatestTxns";
import {
  getAddressDetail,
  getAddressTransactions,
} from "@/lib/api/fetchExplorer";
import { formatMstc, formatNumber } from "@/lib/utils/format";

async function AddressDetailContent({ addr }: { addr: string }) {
  const [addressInfo, txs] = await Promise.all([
    getAddressDetail(addr),
    getAddressTransactions(addr),
  ]);

  return (
    <div className="space-y-4">
      <Panel className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Tag>{addressInfo?.is_contract ? "Contract" : "Address"}</Tag>
              {addressInfo?.is_verified && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
                  Verified
                </span>
              )}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Address address={addr} start={20} end={8} />
            </div>
          </div>
        </div>
      </Panel>

      <StatGrid
        items={[
          {
            label: "MSTC Balance",
            value: formatMstc(addressInfo?.coin_balance ?? "0", 6),
          },
          {
            label: "Transactions",
            value: formatNumber(addressInfo?.transactions_count ?? txs.length),
          },
          {
            label: "Token Transfers",
            value: formatNumber(addressInfo?.token_transfers_count ?? 0),
          },
          {
            label: "Contract Status",
            value: addressInfo?.is_contract
              ? addressInfo.is_verified
                ? "Verified"
                : "Unverified"
              : "EOA",
          },
        ]}
      />

      {txs.length > 0 ? (
        <LatestTxns transactions={txs} />
      ) : (
        <Panel className="p-6">
          <EmptyState
            title="No recent transactions"
            description="No recent transactions were found for this address."
          />
        </Panel>
      )}
    </div>
  );
}

async function AddressDetailLoader({
  params,
}: {
  params: Promise<{ addr: string }>;
}) {
  const { addr } = await params;
  return <AddressDetailContent addr={addr} />;
}

export default function AddressDetailPage({
  params,
}: {
  params: Promise<{ addr: string }>;
}) {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader title="Address Overview" breadcrumb="Address" />
        <Suspense
          fallback={
            <Panel className="p-6 space-y-3">
              <Skeleton className="h-5 w-72" />
              <Skeleton className="h-24 w-full" />
            </Panel>
          }
        >
          <AddressDetailLoader params={params} />
        </Suspense>
      </main>
    </>
  );
}
