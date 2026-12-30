import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TableSkeleton } from "@/components/ui/States";
import { TokensTableClient } from "@/components/tokens/TokensTableClient";
import { getTokensList } from "@/lib/api/fetchExplorer";

async function TokensContent() {
  const tokens = await getTokensList();
  return <TokensTableClient tokens={tokens} />;
}

export default function TokensPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Tokens"
          description="ERC-20, ERC-721, and ERC-1155 tokens on MST Mainnet"
          breadcrumb="Tokens"
        />
        <Suspense
          fallback={
            <Panel className="overflow-hidden">
              <TableSkeleton rows={8} />
            </Panel>
          }
        >
          <TokensContent />
        </Suspense>
      </main>
    </>
  );
}
