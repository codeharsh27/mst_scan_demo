"use client";

import { useState } from "react";
import Link from "next/link";
import type { TransactionItem } from "@/lib/api/blockscout";
import { formatMstc } from "@/lib/utils/format";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Address, Hash } from "@/components/ui/AddressAndHash";
import { Status } from "@/components/ui/StatusAndTag";
import { MethodChip } from "@/components/ui/MethodChip";
import { Pagination } from "@/components/ui/Pagination";
import { Tabs } from "@/components/ui/Tabs";
import { Select } from "@/components/ui/FormControls";
import { Tooltip } from "@/components/ui/Tooltip";
import { useNetwork } from "@/components/providers/NetworkProvider";
import { getApiBaseUrl } from "@/lib/network";

interface TransactionsTableClientProps {
  initialItems: TransactionItem[];
  initialNextPageParams: Record<string, string | number> | null;
  initialIsLive: boolean;
}

type StatusFilter = "all" | "validated" | "pending";
type TypeFilter =
  | "all"
  | "coin_transfer"
  | "contract_call"
  | "token_transfer"
  | "contract_creation";

function formatFee(weiValue: string | number | undefined): string {
  const formatted = formatMstc(weiValue, 5);
  return formatted === "0 MSTC" ? "<0.00001 MSTC" : formatted;
}

function formatFullMstc(weiValue: string | number | undefined): string {
  return formatMstc(weiValue, 18);
}

export function TransactionsTableClient({
  initialItems,
  initialNextPageParams,
  initialIsLive,
}: TransactionsTableClientProps) {
  const { network } = useNetwork();
  const [items, setItems] = useState<TransactionItem[]>(initialItems);
  const [nextPageParams, setNextPageParams] = useState<Record<
    string,
    string | number
  > | null>(initialNextPageParams);
  const [historyStack, setHistoryStack] = useState<
    Array<{
      items: TransactionItem[];
      nextPageParams: Record<string, string | number> | null;
    }>
  >([]);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(initialIsLive);

  const fetchFromApi = async (
    nextStatus: StatusFilter,
    nextType: TypeFilter,
    cursor?: Record<string, string | number> | null
  ) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (nextStatus !== "all") qs.set("filter", nextStatus);
      if (nextType !== "all") qs.set("type", nextType);
      if (cursor) {
        Object.entries(cursor).forEach(([k, v]) => qs.set(k, String(v)));
      }
      const query = qs.toString();
      const res = await fetch(
        `${getApiBaseUrl(network)}/transactions${query ? `?${query}` : ""}`,
        { signal: AbortSignal.timeout(7000) }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        items?: TransactionItem[];
        next_page_params?: Record<string, string | number> | null;
      };
      setItems(data.items ?? []);
      setNextPageParams(data.next_page_params ?? null);
      setIsLive(true);
    } catch {
      setError("Could not fetch transactions from MST Mainnet.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(1);
    setHistoryStack([]);
    void fetchFromApi(nextStatus, typeFilter, null);
  };

  const handleTypeChange = (nextType: TypeFilter) => {
    setTypeFilter(nextType);
    setPage(1);
    setHistoryStack([]);
    void fetchFromApi(statusFilter, nextType, null);
  };

  const handleNext = () => {
    if (!nextPageParams) return;
    setHistoryStack((prev) => [...prev, { items, nextPageParams }]);
    setPage((p) => p + 1);
    void fetchFromApi(statusFilter, typeFilter, nextPageParams);
  };

  const handlePrev = () => {
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((s) => s.slice(0, -1));
    setItems(prev.items);
    setNextPageParams(prev.nextPageParams);
    setPage((p) => Math.max(1, p - 1));
  };

  const displayedRows = items.slice(0, pageSize);

  const columns: DataTableColumn<TransactionItem>[] = [
    {
      key: "hash",
      header: "Transaction",
      render: (tx) => (
        <div>
          <Hash hash={tx.hash} href={`/tx/${tx.hash}`} start={8} end={4} />
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            <RelativeTime timestamp={tx.timestamp} />
          </p>
        </div>
      ),
    },
    {
      key: "block",
      header: "Block",
      render: (tx) => (
        <Link
          href={`/block/${tx.block_number}`}
          className="font-mono text-xs font-medium text-[var(--accent-hash)] hover:underline tabular-nums"
        >
          #{tx.block_number}
        </Link>
      ),
    },
    {
      key: "fromTo",
      header: "From → To",
      render: (tx) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Address address={tx.from?.hash ?? ""} start={4} end={4} />
          <span className="text-[var(--text-secondary)]">→</span>
          {tx.to?.hash ? (
            <Address address={tx.to.hash} start={4} end={4} />
          ) : (
            <span className="text-xs text-[var(--text-secondary)]">Contract Create</span>
          )}
        </div>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (tx) => (
        <MethodChip
          transactionTypes={tx.transaction_types}
          method={tx.method}
        />
      ),
    },
    {
      key: "valueFee",
      header: "Value / Fee",
      align: "right",
      render: (tx) => (
        <div className="tabular-nums">
          <Tooltip content={formatFullMstc(tx.value)}>
            <span className="text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
              {formatMstc(tx.value, 5)}
            </span>
          </Tooltip>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
            <Tooltip content={formatFullMstc(tx.fee?.value)}>
              <span>{formatFee(tx.fee?.value)} fee</span>
            </Tooltip>
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      render: (tx) => <Status status={tx.status} />,
    },
  ];

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Tabs
          value={statusFilter}
          onChange={handleStatusChange}
          options={[
            { value: "all", label: "All" },
            { value: "validated", label: "Validated" },
            { value: "pending", label: "Pending" },
          ]}
        />

        <Select
          aria-label="Filter by transaction type"
          value={typeFilter}
          onChange={(e) => handleTypeChange(e.target.value as TypeFilter)}
          className="h-8 text-xs"
        >
          <option value="all">All types</option>
          <option value="coin_transfer">Coin transfer</option>
          <option value="contract_call">Contract call</option>
          <option value="token_transfer">Token transfer</option>
          <option value="contract_creation">Contract creation</option>
        </Select>
      </div>

      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
        <span
          className={`h-2 w-2 rounded-full ${
            isLive ? "bg-[var(--status-success)]" : "bg-[var(--status-pending)]"
          }`}
        />
        <span>
          {isLive ? "MST Mainnet Live" : "Snapshot data"} · {displayedRows.length} shown
        </span>
      </div>
    </div>
  );

  return (
    <DataTable
      columns={columns}
      rows={displayedRows}
      rowKey={(tx) => tx.hash}
      loading={loading}
      error={error}
      onRetry={() => fetchFromApi(statusFilter, typeFilter, null)}
      emptyTitle="No transactions match these filters"
      emptyDescription="Try switching back to All transactions or clearing the type filter."
      toolbar={toolbar}
      renderMobileCard={(tx) => (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Hash hash={tx.hash} href={`/tx/${tx.hash}`} start={6} end={4} />
            <span className="text-[11px] text-[var(--text-secondary)] shrink-0">
              <RelativeTime timestamp={tx.timestamp} />
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <Address address={tx.from?.hash ?? ""} start={4} end={3} />
            <span className="text-[var(--text-secondary)]">→</span>
            {tx.to?.hash ? (
              <Address address={tx.to.hash} start={4} end={3} />
            ) : (
              <span className="text-[var(--text-secondary)]">Contract</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
            <MethodChip
              transactionTypes={tx.transaction_types}
              method={tx.method}
            />
            <div className="flex items-center gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">
                {formatMstc(tx.value, 5)}
              </span>
              <Status status={tx.status} />
            </div>
          </div>
        </div>
      )}
      footer={
        <Pagination
          page={page}
          pageSize={pageSize}
          onPageSizeChange={(size) => setPageSize(size)}
          hasPrev={historyStack.length > 0}
          hasNext={Boolean(nextPageParams)}
          onPrev={handlePrev}
          onNext={handleNext}
          loading={loading}
          totalLabel={`Showing ${displayedRows.length} rows`}
        />
      }
    />
  );
}
