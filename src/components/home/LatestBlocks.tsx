import Link from "next/link";
import type { BlockItem } from "@/lib/api/blockscout";
import { formatMstc } from "@/lib/utils/format";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { Address } from "@/components/ui/AddressAndHash";

interface LatestBlocksProps {
  blocks: BlockItem[];
}

export function LatestBlocks({ blocks }: LatestBlocksProps) {
  const displayed = blocks.slice(0, 6);

  return (
    <section
      aria-label="Latest blocks"
      className="flex h-full flex-col rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-panel-soft)] p-3.5 md:p-4 md:backdrop-blur-[var(--panel-blur)] transition-colors duration-150"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Latest blocks
        </h2>
        <Link
          href="/blocks"
          className="text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:underline whitespace-nowrap"
        >
          View all →
        </Link>
      </div>

      {displayed.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-8 text-xs text-[var(--text-secondary)]">
          No recent blocks available.
        </div>
      ) : (
        <div className="flex flex-1 flex-col divide-y divide-[var(--border-subtle)]">
          {displayed.map((block) => {
            const rewardWei = block.rewards?.[0]?.reward ?? "0";
            const txCount = block.transaction_count ?? 0;

            return (
              <div
                key={block.height}
                className="group flex h-[56px] items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/block/${block.height}`}
                      className="text-[13px] font-semibold text-[var(--accent-link)] hover:underline tabular-nums"
                    >
                      #{block.height}
                    </Link>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      <RelativeTime timestamp={block.timestamp} />
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                    <span>Validator</span>
                    <Address address={block.miner?.hash ?? ""} start={6} end={4} />
                  </div>
                </div>

                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {txCount} {txCount === 1 ? "txn" : "txns"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
                    {formatMstc(rewardWei, 4)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
