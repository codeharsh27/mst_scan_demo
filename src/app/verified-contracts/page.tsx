import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/States";
import { VerifiedContractsClient } from "@/components/contracts/VerifiedContractsClient";
import { getVerifiedContracts } from "@/lib/api/fetchExplorer";

async function VerifiedContractsContent() {
  const contracts = await getVerifiedContracts();
  return <VerifiedContractsClient contracts={contracts} />;
}

export default function VerifiedContractsPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Verified Contracts"
          description="Smart contracts with verified source code on MST Mainnet"
          breadcrumb="Verified contracts"
          actions={
            <Link href="/verify-contract">
              <Button variant="primary" size="sm">
                Verify Contract
              </Button>
            </Link>
          }
        />
        <Suspense
          fallback={
            <Panel className="overflow-hidden">
              <TableSkeleton rows={8} />
            </Panel>
          }
        >
          <VerifiedContractsContent />
        </Suspense>
      </main>
    </>
  );
}
