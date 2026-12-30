import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TableSkeleton } from "@/components/ui/States";
import { TransactionsTableClient } from "@/components/txs/TransactionsTableClient";
import { getTransactionsPage } from "@/lib/api/fetchExplorer";

async function TransactionsContent() {
  const { items, nextPageParams, isLive } = await getTransactionsPage();

  return (
    <TransactionsTableClient
      initialItems={items}
      initialNextPageParams={nextPageParams}
      initialIsLive={isLive}
    />
  );
}

export default function TransactionsPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Transactions"
          breadcrumb="Transactions"
          description="Real-time ledger of validated and pending transactions on MST Mainnet"
        />

        <Suspense
          fallback={
            <Panel className="overflow-hidden">
              <TableSkeleton rows={10} />
            </Panel>
          }
        >
          <TransactionsContent />
        </Suspense>
      </main>
    </>
  );
}
