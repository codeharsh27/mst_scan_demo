import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TableSkeleton } from "@/components/ui/States";
import { TokenTransfersClient } from "@/components/tokens/TokenTransfersClient";
import { getTokenTransfers } from "@/lib/api/fetchExplorer";

async function TokenTransfersContent() {
  const transfers = await getTokenTransfers();
  return <TokenTransfersClient transfers={transfers} />;
}

export default function TokenTransfersPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Token Transfers"
          description="Latest ERC-20, ERC-721, and ERC-1155 token transfers on MST Mainnet"
          breadcrumb="Token transfers"
        />
        <Suspense
          fallback={
            <Panel className="overflow-hidden">
              <TableSkeleton rows={8} />
            </Panel>
          }
        >
          <TokenTransfersContent />
        </Suspense>
      </main>
    </>
  );
}
