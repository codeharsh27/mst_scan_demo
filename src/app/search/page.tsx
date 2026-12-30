import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Tag } from "@/components/ui/StatusAndTag";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { searchExplorer } from "@/lib/api/fetchExplorer";

async function SearchResultsContent({
  query,
  filter,
}: {
  query: string;
  filter: string;
}) {
  const results = query ? await searchExplorer(query) : [];

  return (
    <Panel className="p-5">
      <p className="mb-4 text-xs text-[var(--text-secondary)]">
        Search results for{" "}
        <span className="font-mono font-medium text-[var(--text-primary)]">&quot;{query}&quot;</span> ({filter})
      </p>

      {results.length === 0 ? (
        <EmptyState
          title="No matches found"
          description="No matching blocks, transactions, addresses, or tokens were found."
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {results.map((item, idx) => {
            const addr = item.address_hash || item.address;
            const href = item.tx_hash
              ? `/tx/${item.tx_hash}`
              : item.block_number !== undefined
              ? `/block/${item.block_number}`
              : addr
              ? `/address/${addr}`
              : "#";
            const label =
              item.name ||
              item.tx_hash ||
              addr ||
              (item.block_number !== undefined ? `Block #${item.block_number}` : "Result");

            return (
              <div
                key={`${item.type}-${idx}`}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="min-w-0">
                  <Link
                    href={href}
                    className="font-mono text-xs font-medium text-[var(--accent-hash)] hover:underline break-all"
                  >
                    {label}
                  </Link>
                  {item.symbol && (
                    <span className="ml-2 text-[11px] text-[var(--text-secondary)]">
                      ({item.symbol})
                    </span>
                  )}
                </div>
                <Tag className="uppercase">{item.type}</Tag>
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

async function SearchLoader({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const sp = await searchParams;
  return (
    <SearchResultsContent
      query={sp.q ?? ""}
      filter={sp.filter ?? "All Filters"}
    />
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader title="Search Results" breadcrumb="Search" />
        <Suspense
          fallback={
            <Panel className="p-6 space-y-3">
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-12 w-full" />
            </Panel>
          }
        >
          <SearchLoader searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
