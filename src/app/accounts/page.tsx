import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TableSkeleton } from "@/components/ui/States";
import { AccountsTableClient } from "@/components/accounts/AccountsTableClient";
import { getTopAccounts } from "@/lib/api/fetchExplorer";

async function AccountsContent() {
  const accounts = await getTopAccounts();
  return <AccountsTableClient accounts={accounts} />;
}

export default function AccountsPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Top Accounts"
          description="Top MSTC holders and active addresses on MST Mainnet"
          breadcrumb="Top accounts"
        />
        <Suspense
          fallback={
            <Panel className="overflow-hidden">
              <TableSkeleton rows={10} />
            </Panel>
          }
        >
          <AccountsContent />
        </Suspense>
      </main>
    </>
  );
}
