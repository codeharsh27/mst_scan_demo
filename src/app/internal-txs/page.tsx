import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TableSkeleton } from "@/components/ui/States";
import { TransactionsTableClient } from "@/components/txs/TransactionsTableClient";
import { getTransactionsPage } from "@/lib/api/fetchExplorer";

async function InternalTxsContent() {
  const { items, nextPageParams, isLive } = await getTransactionsPage();
  const contractCalls = items.filter((t) =>
    t.transaction_types?.includes("contract_call")
  );
  return (
    <TransactionsTableClient
      initialItems={contractCalls.length ? contractCalls : items}
      initialNextPageParams={nextPageParams}
      initialIsLive={isLive}
    />
  );
}

export default function InternalTxsPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Internal Transactions"
          description="Contract-initiated internal value transfers and calls on MST Mainnet"
          breadcrumb="Internal transactions"
        />
        <Suspense
          fallback={
            <Panel className="overflow-hidden">
              <TableSkeleton rows={10} />
            </Panel>
          }
        >
          <InternalTxsContent />
        </Suspense>
      </main>
    </>
  );
}
