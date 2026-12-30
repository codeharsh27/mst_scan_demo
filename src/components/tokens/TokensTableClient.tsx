"use client";

import { useState } from "react";
import Link from "next/link";
import type { TokenItem } from "@/lib/api/fetchExplorer";
import { formatNumber } from "@/lib/utils/format";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Address } from "@/components/ui/AddressAndHash";
import { Tag } from "@/components/ui/StatusAndTag";
import { Pagination } from "@/components/ui/Pagination";
import { Tabs } from "@/components/ui/Tabs";

type TokenTypeTab = "all" | "ERC-20" | "ERC-721" | "ERC-1155";

export function TokensTableClient({ tokens }: { tokens: TokenItem[] }) {
  const [typeFilter, setTypeFilter] = useState<TokenTypeTab>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(25);

  const filtered =
    typeFilter === "all"
      ? tokens
      : tokens.filter((t) => t.type?.toUpperCase() === typeFilter);

  const start = (page - 1) * pageSize;
  const displayed = filtered.slice(start, start + pageSize);

  const columns: DataTableColumn<TokenItem>[] = [
    {
      key: "token",
      header: "Token",
      render: (tok) => (
        <div>
          <Link
            href={`/address/${tok.address_hash}`}
            className="text-xs font-semibold text-[var(--accent-hash)] hover:underline"
          >
            {tok.name || "Unnamed Token"}
          </Link>
          {tok.symbol && (
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{tok.symbol}</p>
          )}
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (tok) => <Tag>{tok.type}</Tag>,
    },
    {
      key: "contract",
      header: "Contract Address",
      render: (tok) => <Address address={tok.address_hash} start={6} end={4} />,
    },
    {
      key: "holders",
      header: "Holders",
      align: "right",
      render: (tok) => (
        <span className="text-xs font-medium text-[var(--text-primary)] tabular-nums">
          {formatNumber(tok.holders_count ?? "0")}
        </span>
      ),
    },
    {
      key: "supply",
      header: "Total Supply",
      align: "right",
      render: (tok) => (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {tok.total_supply ? formatNumber(tok.total_supply.slice(0, 12)) : "—"}
        </span>
      ),
    },
  ];

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Tabs
        value={typeFilter}
        onChange={(v) => {
          setTypeFilter(v);
          setPage(1);
        }}
        options={[
          { value: "all", label: "All" },
          { value: "ERC-20", label: "ERC-20" },
          { value: "ERC-721", label: "ERC-721" },
          { value: "ERC-1155", label: "ERC-1155" },
        ]}
      />
      <span className="text-xs text-[var(--text-secondary)]">
        {filtered.length} tokens indexed
      </span>
    </div>
  );

  return (
    <DataTable
      columns={columns}
      rows={displayed}
      rowKey={(tok) => tok.address_hash}
      toolbar={toolbar}
      emptyTitle="No tokens match this filter"
      renderMobileCard={(tok) => (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/address/${tok.address_hash}`}
              className="text-xs font-semibold text-[var(--accent-hash)] hover:underline"
            >
              {tok.name || "Unnamed Token"}{" "}
              {tok.symbol ? `(${tok.symbol})` : ""}
            </Link>
            <Tag>{tok.type}</Tag>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <Address address={tok.address_hash} start={6} end={4} />
            <span className="text-[var(--text-secondary)] tabular-nums">
              Holders: {formatNumber(tok.holders_count ?? "0")}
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
          hasNext={start + pageSize < filtered.length}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => p + 1)}
          totalLabel={`Showing ${displayed.length} of ${filtered.length}`}
        />
      }
    />
  );
}
