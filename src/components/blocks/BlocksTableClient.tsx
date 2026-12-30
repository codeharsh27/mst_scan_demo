"use client";

import { useState } from "react";
import Link from "next/link";
import type { DetailedBlock } from "@/lib/api/fetchExplorer";
import { formatMstc, formatNumber } from "@/lib/utils/format";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Address } from "@/components/ui/AddressAndHash";
import { Tag } from "@/components/ui/StatusAndTag";
import { Pagination } from "@/components/ui/Pagination";
import { Tooltip } from "@/components/ui/Tooltip";
import { useNetwork } from "@/components/providers/NetworkProvider";
import { getApiBaseUrl } from "@/lib/network";

interface BlocksTableClientProps {
  initialBlocks: DetailedBlock[];
}

export function BlocksTableClient({ initialBlocks }: BlocksTableClientProps) {
  const { network } = useNetwork();
  const [blocks, setBlocks] = useState<DetailedBlock[]>(initialBlocks);
  const [nextPageParams, setNextPageParams] = useState<Record<string, string | number> | null>(null);
  const [historyStack, setHistoryStack] = useState<DetailedBlock[][]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBlocks = async (cursor?: Record<string, string | number> | null) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (cursor) {
        Object.entries(cursor).forEach(([k, v]) => qs.set(k, String(v)));
      }
      const query = qs.toString();
      const res = await fetch(
        `${getApiBaseUrl(network)}/blocks${query ? `?${query}` : ""}`,
        { signal: AbortSignal.timeout(7000) }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        items?: DetailedBlock[];
        next_page_params?: Record<string, string | number> | null;
      };
      setBlocks(data.items ?? []);
      setNextPageParams(data.next_page_params ?? null);
    } catch {
      setError("Could not fetch blocks from MST Mainnet.");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (!nextPageParams) return;
    setHistoryStack((s) => [...s, blocks]);
    setPage((p) => p + 1);
    void fetchBlocks(nextPageParams);
  };

  const handlePrev = () => {
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((s) => s.slice(0, -1));
    setBlocks(prev);
    setPage((p) => Math.max(1, p - 1));
  };

  const displayed = blocks.slice(0, pageSize);

  const columns: DataTableColumn<DetailedBlock>[] = [
    {
      key: "block",
      header: "Block",
      render: (block) => (
        <div>
          <Link
            href={`/block/${block.height}`}
            className="font-mono text-xs font-semibold text-[var(--accent-hash)] hover:underline tabular-nums"
          >
            #{block.height}
          </Link>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            <RelativeTime timestamp={block.timestamp} />
          </p>
        </div>
      ),
    },
    {
      key: "txns",
      header: "Transactions",
      render: (block) => (
        <Tag>
          {block.transaction_count ?? 0}{" "}
          {(block.transaction_count ?? 0) === 1 ? "txn" : "txns"}
        </Tag>
      ),
    },
    {
      key: "validator",
      header: "Validator",
      render: (block) => (
        <Address address={block.miner?.hash ?? ""} start={6} end={4} />
      ),
    },
    {
      key: "gasUsed",
      header: "Gas Used",
      align: "right",
      render: (block) => (
        <span className="text-xs text-[var(--text-primary)] tabular-nums">
          {formatNumber(block.gas_used ?? "0")}
        </span>
      ),
    },
    {
      key: "size",
      header: "Size",
      align: "right",
      render: (block) => (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {block.size ? `${formatNumber(block.size)} B` : "—"}
        </span>
      ),
    },
    {
      key: "reward",
      header: "Reward",
      align: "right",
      render: (block) => {
        const rewardWei = block.rewards?.[0]?.reward ?? "0";
        return (
          <Tooltip content={formatMstc(rewardWei, 18)}>
            <span className="text-xs font-medium text-[var(--text-primary)] tabular-nums">
              {formatMstc(rewardWei, 4)}
            </span>
          </Tooltip>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={displayed}
      rowKey={(b) => String(b.height)}
      loading={loading}
      error={error}
      onRetry={() => fetchBlocks(null)}
      emptyTitle="No blocks found"
      renderMobileCard={(block) => {
        const rewardWei = block.rewards?.[0]?.reward ?? "0";
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Link
                  href={`/block/${block.height}`}
                  className="font-mono text-xs font-semibold text-[var(--accent-hash)] hover:underline tabular-nums"
                >
                  #{block.height}
                </Link>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  <RelativeTime timestamp={block.timestamp} />
                </span>
              </div>
              <Tag>{block.transaction_count ?? 0} txns</Tag>
            </div>
            <div className="flex items-center justify-between text-xs">
              <Address address={block.miner?.hash ?? ""} start={4} end={4} />
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {formatMstc(rewardWei, 4)}
              </span>
            </div>
          </div>
        );
      }}
      footer={
        <Pagination
          page={page}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
          hasPrev={historyStack.length > 0}
          hasNext={Boolean(nextPageParams)}
          onPrev={handlePrev}
          onNext={handleNext}
          loading={loading}
          totalLabel={`Showing ${displayed.length} blocks`}
        />
      }
    />
  );
}
