import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Status } from "@/components/ui/StatusAndTag";
import { MethodChip } from "@/components/ui/MethodChip";
import { Address, Hash } from "@/components/ui/AddressAndHash";
import { CopyButton } from "@/components/ui/CopyButton";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { getTransactionDetail } from "@/lib/api/fetchExplorer";
import { formatMstc, formatNumber } from "@/lib/utils/format";

function formatFee(weiValue: string | number | undefined): string {
  const formatted = formatMstc(weiValue, 8);
  return formatted === "0 MSTC" ? "<0.00001 MSTC" : formatted;
}

async function TxDetailContent({ hash }: { hash: string }) {
  const tx = await getTransactionDetail(hash);

  if (!tx) {
    return (
      <Panel className="p-6">
        <EmptyState
          title="Transaction not found"
          description={`Transaction ${hash} was not found or the node is temporarily unreachable.`}
        />
      </Panel>
    );
  }

  const rows = [
    {
      label: "Transaction Hash",
      value: (
        <Hash hash={tx.hash} href={`/tx/${tx.hash}`} start={20} end={8} />
      ),
    },
    {
      label: "Status",
      value: <Status status={tx.status} />,
    },
    {
      label: "Block",
      value: (
        <Link
          href={`/block/${tx.block_number}`}
          className="font-mono text-xs font-semibold text-[var(--accent-link)] hover:underline tabular-nums"
        >
          #{tx.block_number}
        </Link>
      ),
    },
    {
      label: "Timestamp",
      value: (
        <span className="text-xs text-[var(--text-primary)]">
          <RelativeTime timestamp={tx.timestamp} />{" "}
          <span className="text-[var(--text-secondary)]">({tx.timestamp})</span>
        </span>
      ),
    },
    {
      label: "Method",
      value: (
        <MethodChip
          transactionTypes={tx.transaction_types}
          method={tx.method}
        />
      ),
    },
    {
      label: "From",
      value: (
        <div className="flex items-center gap-2">
          <Address address={tx.from?.hash ?? ""} start={20} end={8} />
        </div>
      ),
    },
    {
      label: "To",
      value: tx.to?.hash ? (
        <div className="flex items-center gap-2">
          <Address address={tx.to.hash} start={20} end={8} />
        </div>
      ) : (
        <span className="text-xs text-[var(--text-secondary)]">Contract Creation</span>
      ),
    },
    {
      label: "Value",
      value: (
        <span className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
          {formatMstc(tx.value, 8)}
        </span>
      ),
    },
    {
      label: "Transaction Fee",
      value: (
        <span className="text-xs text-[var(--text-primary)] tabular-nums">
          {formatFee(tx.fee?.value)}
        </span>
      ),
    },
    {
      label: "Gas Used / Limit",
      value: (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {formatNumber(tx.gas_used ?? "0")} / {formatNumber(tx.gas_limit ?? "0")}
        </span>
      ),
    },
    {
      label: "Nonce",
      value: (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {tx.nonce ?? "—"}
        </span>
      ),
    },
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

      {tx.raw_input && tx.raw_input !== "0x" && (
        <Panel className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">Raw Input Data</h2>
            <CopyButton text={tx.raw_input} label="Copy raw input" />
          </div>
          <pre className="max-h-44 overflow-auto rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono text-[11px] text-[var(--text-primary)] break-all whitespace-pre-wrap">
            {tx.raw_input}
          </pre>
        </Panel>
      )}
    </div>
  );
}

async function TxDetailLoader({ params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  return <TxDetailContent hash={hash} />;
}

export default function TxDetailPage({
  params,
}: {
  params: Promise<{ hash: string }>;
}) {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader title="Transaction Details" breadcrumb="Transaction" />
        <Suspense
          fallback={
            <Panel className="p-6 space-y-3">
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-32 w-full" />
            </Panel>
          }
        >
          <TxDetailLoader params={params} />
        </Suspense>
      </main>
    </>
  );
}
