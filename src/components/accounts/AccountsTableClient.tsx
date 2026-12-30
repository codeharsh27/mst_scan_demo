"use client";

import { useState } from "react";
import type { TopAccountItem } from "@/lib/api/fetchExplorer";
import { formatMstc, formatNumber } from "@/lib/utils/format";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Address } from "@/components/ui/AddressAndHash";
import { Tag } from "@/components/ui/StatusAndTag";
import { Pagination } from "@/components/ui/Pagination";
import { Tooltip } from "@/components/ui/Tooltip";

export function AccountsTableClient({
  accounts,
}: {
  accounts: TopAccountItem[];
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(25);

  const start = (page - 1) * pageSize;
  const displayed = accounts.slice(start, start + pageSize);

  const columns: DataTableColumn<TopAccountItem>[] = [
    {
      key: "rank",
      header: "Rank",
      render: (acc) => {
        const idx = accounts.indexOf(acc);
        return (
          <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            #{idx + 1}
          </span>
        );
      },
    },
    {
      key: "address",
      header: "Address",
      render: (acc) => (
        <div className="flex items-center gap-2">
          <Address address={acc.hash} start={8} end={6} />
          {acc.name && (
            <span className="text-xs text-[var(--text-secondary)]">({acc.name})</span>
          )}
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (acc) => <Tag>{acc.is_contract ? "Contract" : "EOA"}</Tag>,
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      render: (acc) => (
        <Tooltip content={formatMstc(acc.coin_balance ?? "0", 18)}>
          <span className="text-xs font-medium text-[var(--text-primary)] tabular-nums">
            {formatMstc(acc.coin_balance ?? "0", 4)}
          </span>
        </Tooltip>
      ),
    },
    {
      key: "txns",
      header: "Txn Count",
      align: "right",
      render: (acc) => (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {formatNumber(acc.transactions_count ?? 0)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={displayed}
      rowKey={(acc) => acc.hash}
      emptyTitle="No accounts available"
      renderMobileCard={(acc) => {
        const idx = accounts.indexOf(acc);
        return (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                  #{idx + 1}
                </span>
                <Address address={acc.hash} start={6} end={4} />
              </div>
              <Tag>{acc.is_contract ? "Contract" : "EOA"}</Tag>
            </div>
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-[var(--text-primary)]">
                {formatMstc(acc.coin_balance ?? "0", 4)}
              </span>
              <span className="text-[var(--text-secondary)]">
                {formatNumber(acc.transactions_count ?? 0)} txns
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
          hasNext={start + pageSize < accounts.length}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => p + 1)}
          totalLabel={`Showing ${displayed.length} of ${accounts.length} accounts`}
        />
      }
    />
  );
}
