import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TableSkeleton } from "@/components/ui/States";
import { BlocksTableClient } from "@/components/blocks/BlocksTableClient";
import { getBlocksList } from "@/lib/api/fetchExplorer";

async function BlocksContent() {
  const blocks = await getBlocksList();
  return <BlocksTableClient initialBlocks={blocks} />;
}

export default function BlocksPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Blocks"
          description="Validated blocks produced on MST Mainnet"
          breadcrumb="Blocks"
        />
        <Suspense
          fallback={
            <Panel className="overflow-hidden">
              <TableSkeleton rows={10} />
            </Panel>
          }
        >
          <BlocksContent />
        </Suspense>
      </main>
    </>
  );
}
