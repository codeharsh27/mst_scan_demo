"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatNumber } from "@/lib/utils/format";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Address } from "@/components/ui/AddressAndHash";
import { Tag } from "@/components/ui/StatusAndTag";
import { Pagination } from "@/components/ui/Pagination";

interface VerifiedContractRow {
  address: { hash: string; name?: string | null };
  language?: string;
  compiler_version?: string;
  transactions_count?: number;
}

export function VerifiedContractsClient({
  contracts,
}: {
  contracts: VerifiedContractRow[];
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(25);

  const start = (page - 1) * pageSize;
  const displayed = contracts.slice(start, start + pageSize);

  const columns: DataTableColumn<VerifiedContractRow>[] = [
    {
      key: "contract",
      header: "Contract",
      render: (c) => (
        <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--status-success)]" />
          <Link
            href={`/address/${c.address.hash}`}
            className="text-[var(--accent-link)] hover:underline"
          >
            {c.address.name || "Verified Contract"}
          </Link>
        </div>
      ),
    },
    {
      key: "address",
      header: "Address",
      render: (c) => <Address address={c.address.hash} start={6} end={4} />,
    },
    {
      key: "language",
      header: "Language",
      render: (c) => <Tag>{c.language || "Solidity"}</Tag>,
    },
    {
      key: "compiler",
      header: "Compiler",
      render: (c) => (
        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
          {c.compiler_version || "—"}
        </span>
      ),
    },
    {
      key: "txns",
      header: "Txns",
      align: "right",
      render: (c) => (
        <span className="text-xs text-[var(--text-primary)] tabular-nums">
          {formatNumber(c.transactions_count ?? 0)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={displayed}
      rowKey={(c) => c.address.hash}
      emptyTitle="No verified contracts"
      emptyDescription="No verified contracts were returned from the node right now."
      renderMobileCard={(c) => (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
              <span>{c.address.name || "Verified Contract"}</span>
            </div>
            <Tag>{c.language || "Solidity"}</Tag>
          </div>
          <div className="flex items-center justify-between text-xs">
            <Address address={c.address.hash} start={6} end={4} />
            <span className="text-[var(--text-secondary)] tabular-nums">
              {formatNumber(c.transactions_count ?? 0)} txns
            </span>
          </div>
        </div>
      )}
      footer={
        <Pagination
          page={page}
          pageSize={pageSize}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
          hasPrev={page > 1}
          hasNext={start + pageSize < contracts.length}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => p + 1)}
          totalLabel={`Showing ${displayed.length} of ${contracts.length} contracts`}
        />
      }
    />
  );
}
