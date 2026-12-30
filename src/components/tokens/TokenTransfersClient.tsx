"use client";

import { useState } from "react";
import Link from "next/link";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Address, Hash } from "@/components/ui/AddressAndHash";
import { Tag } from "@/components/ui/StatusAndTag";
import { MethodChip } from "@/components/ui/MethodChip";
import { Pagination } from "@/components/ui/Pagination";

export interface TokenTransferRow {
  tx_hash?: string;
  transaction_hash?: string;
  timestamp?: string;
  method?: string | null;
  type?: string;
  from?: { hash?: string };
  to?: { hash?: string };
  token?: {
    name?: string | null;
    symbol?: string | null;
    type?: string;
    address_hash?: string;
  };
  total?: { value?: string; token_id?: string; decimals?: string | null } | null;
}

export function TokenTransfersClient({
  transfers,
}: {
  transfers: TokenTransferRow[];
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(25);

  const start = (page - 1) * pageSize;
  const displayed = transfers.slice(start, start + pageSize);

  const columns: DataTableColumn<TokenTransferRow>[] = [
    {
      key: "hash",
      header: "Txn Hash",
      render: (tr) => {
        const hash = tr.transaction_hash || tr.tx_hash || "";
        return (
          <div>
            {hash ? (
              <Hash hash={hash} href={`/tx/${hash}`} start={8} end={4} />
            ) : (
              <span className="text-xs text-[var(--text-secondary)]">—</span>
            )}
            {tr.timestamp && (
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                <RelativeTime timestamp={tr.timestamp} />
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: "token",
      header: "Token",
      render: (tr) => (
        <div className="flex items-center gap-2">
          <Link
            href={tr.token?.address_hash ? `/address/${tr.token.address_hash}` : "#"}
            className="text-xs font-medium text-[var(--accent-link)] hover:underline"
          >
            {tr.token?.symbol || tr.token?.name || "Token"}
          </Link>
          {tr.token?.type && <Tag>{tr.token.type}</Tag>}
        </div>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (tr) => (
        <MethodChip
          transactionTypes={tr.type ? [tr.type] : ["token_transfer"]}
          method={tr.method}
          context="token"
        />
      ),
    },
    {
      key: "fromTo",
      header: "From → To",
      render: (tr) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Address address={tr.from?.hash ?? ""} start={4} end={4} />
          <span className="text-[var(--text-secondary)]">→</span>
          <Address address={tr.to?.hash ?? ""} start={4} end={4} />
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount / ID",
      align: "right",
      render: (tr) => {
        const amountOrId =
          tr.total?.value || (tr.total?.token_id ? `#${tr.total.token_id}` : "1");
        return (
          <span className="text-xs font-medium text-[var(--text-primary)] tabular-nums">
            {amountOrId}
          </span>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={displayed}
      rowKey={(tr) => `${tr.transaction_hash || tr.tx_hash || "tx"}-${tr.from?.hash ?? ""}-${tr.total?.token_id ?? tr.total?.value ?? ""}`}
      emptyTitle="No recent token transfers"
      emptyDescription="No recent ERC-20, ERC-721, or ERC-1155 transfers were returned."
      renderMobileCard={(tr) => {
        const hash = tr.transaction_hash || tr.tx_hash || "";
        const amountOrId =
          tr.total?.value || (tr.total?.token_id ? `#${tr.total.token_id}` : "1");
        return (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              {hash ? (
                <Hash hash={hash} href={`/tx/${hash}`} start={6} end={4} />
              ) : (
                <span className="text-xs text-[var(--text-secondary)]">—</span>
              )}
              <div className="flex items-center gap-1.5">
                <MethodChip
                  transactionTypes={tr.type ? [tr.type] : ["token_transfer"]}
                  method={tr.method}
                  context="token"
                />
                {tr.token?.type && <Tag>{tr.token.type}</Tag>}
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1">
                <Address address={tr.from?.hash ?? ""} start={4} end={3} />
                <span className="text-[var(--text-secondary)]">→</span>
                <Address address={tr.to?.hash ?? ""} start={4} end={3} />
              </div>
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {amountOrId}
              </span>
            </div>
          </div>
        );
      }}
      footer={
        <Pagination
          page={page}
          pageSize={pageSize}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
          hasPrev={page > 1}
          hasNext={start + pageSize < transfers.length}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => p + 1)}
          totalLabel={`Showing ${displayed.length} of ${transfers.length}`}
        />
      }
    />
  );
}
