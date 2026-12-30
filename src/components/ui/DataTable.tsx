"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Panel } from "@/components/ui/Panel";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/States";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  className?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  renderMobileCard: (row: T) => ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  toolbar?: ReactNode;
  footer?: ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  renderMobileCard,
  loading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  toolbar,
  footer,
}: DataTableProps<T>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Panel className="overflow-hidden">
      {toolbar && (
        <div className="border-b border-[var(--border-subtle)] px-4 py-3">
          {toolbar}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={8} />
      ) : error ? (
        <ErrorState description={error} onRetry={onRetry} />
      ) : rows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <>
          {/* Mobile Stacked Cards (< 768px) */}
          <div className="divide-y divide-[var(--border-subtle)] px-3 md:hidden">
            {rows.map((row, idx) => (
              <motion.div
                key={rowKey(row)}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: idx < 8 && !shouldReduceMotion ? idx * 0.03 : 0,
                  duration: 0.16,
                }}
                className="py-3"
              >
                {renderMobileCard(row)}
              </motion.div>
            ))}
          </div>

          {/* Desktop / Tablet Table (>= 768px) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[12px] font-medium text-[var(--text-secondary)]">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-4 py-3 font-medium whitespace-nowrap ${
                        col.align === "right" ? "text-right" : "text-left"
                      } ${col.className ?? ""}`}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {rows.map((row, idx) => (
                  <motion.tr
                    key={rowKey(row)}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 6 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: idx < 8 && !shouldReduceMotion ? idx * 0.03 : 0,
                      duration: 0.16,
                    }}
                    className="group h-[56px] transition-colors duration-150 hover:bg-[var(--bg-hover)]"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-2 align-middle ${
                          col.align === "right" ? "text-right" : "text-left"
                        } ${col.className ?? ""}`}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {footer}
    </Panel>
  );
}
