import Link from "next/link";
import type { TransactionItem } from "@/lib/api/blockscout";
import { formatMstc } from "@/lib/utils/format";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { Address, Hash } from "@/components/ui/AddressAndHash";
import { Status } from "@/components/ui/StatusAndTag";
import { MethodChip } from "@/components/ui/MethodChip";

interface LatestTxnsProps {
  transactions: TransactionItem[];
}

function formatFee(weiValue: string | number | undefined): string {
  const formatted = formatMstc(weiValue, 5);
  return formatted === "0 MSTC" ? "<0.00001 MSTC" : formatted;
}

export function LatestTxns({ transactions }: LatestTxnsProps) {
  const displayed = transactions.slice(0, 6);

  return (
    <section
      aria-label="Latest transactions"
      className="flex h-full flex-col rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-panel-soft)] p-3.5 md:p-4 md:backdrop-blur-[var(--panel-blur)] transition-colors duration-150"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Latest transactions
        </h2>
        <Link
          href="/txs"
          className="text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:underline whitespace-nowrap"
        >
          View all →
        </Link>
      </div>

      {displayed.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-8 text-xs text-[var(--text-secondary)]">
          No recent transactions available.
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (< 768px) */}
          <div className="divide-y divide-[var(--border-subtle)] md:hidden">
            {displayed.map((tx) => {
              return (
                <div key={tx.hash} className="group space-y-2 py-3 first:pt-1 last:pb-1">
                  <div className="flex items-center justify-between gap-2">
                    <Hash hash={tx.hash} href={`/tx/${tx.hash}`} start={6} end={4} />
                    <span className="text-[11px] text-[var(--text-secondary)] shrink-0">
                      <RelativeTime timestamp={tx.timestamp} />
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <Address address={tx.from?.hash ?? ""} start={4} end={4} />
                    <span className="text-[var(--text-secondary)]">→</span>
                    {tx.to?.hash ? (
                      <Address address={tx.to.hash} start={4} end={4} />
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
              );
            })}
          </div>

          {/* Desktop / Tablet Plain Table (>= 768px) */}
          <div className="hidden flex-1 overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[12px] font-medium text-[var(--text-secondary)]">
                  <th className="pb-2 pr-1.5 font-medium">Transaction</th>
                  <th className="pb-2 px-1.5 font-medium">From → To</th>
                  <th className="pb-2 px-1.5 font-medium">Method</th>
                  <th className="pb-2 px-1.5 font-medium">Value / Fee</th>
                  <th className="pb-2 pl-1.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {displayed.map((tx) => {
                  return (
                    <tr
                      key={tx.hash}
                      className="group h-[56px] transition-colors duration-150 hover:bg-[var(--bg-hover)]"
                    >
                      <td className="py-2 pr-1.5 align-middle">
                        <Hash hash={tx.hash} href={`/tx/${tx.hash}`} start={6} end={4} />
                        <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                          <RelativeTime timestamp={tx.timestamp} />
                        </p>
                      </td>

                      <td className="px-1.5 py-2 align-middle">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <Address address={tx.from?.hash ?? ""} start={4} end={4} />
                          <span className="text-[var(--text-secondary)]">→</span>
                          {tx.to?.hash ? (
                            <Address address={tx.to.hash} start={4} end={4} />
                          ) : (
                            <span className="text-xs text-[var(--text-secondary)]">
                              Contract
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-1.5 py-2 align-middle">
                        <MethodChip
                          transactionTypes={tx.transaction_types}
                          method={tx.method}
                        />
                      </td>

                      <td className="px-1.5 py-2 align-middle tabular-nums">
                        <p className="text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
                          {formatMstc(tx.value, 5)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
                          {formatFee(tx.fee?.value)} fee
                        </p>
                      </td>

                      <td className="py-2 pl-1.5 text-right align-middle">
                        <Status status={tx.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
