import type { ReactNode } from "react";

export function Tag({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-[var(--bg-tag)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}

export function Status({
  status,
}: {
  status: "success" | "failed" | "pending" | string | undefined | null;
}) {
  const normalized = (status ?? "").toLowerCase();
  const isSuccess = normalized === "ok" || normalized === "success";
  const isPending = normalized === "pending";

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isSuccess
            ? "bg-[var(--status-success)]"
            : isPending
            ? "bg-[var(--status-pending)]"
            : "bg-[var(--status-failed)]"
        }`}
      />
      <span
        className={
          isSuccess
            ? "text-[var(--text-primary)]"
            : isPending
            ? "text-[var(--status-pending)]"
            : "text-[var(--status-failed)]"
        }
      >
        {isSuccess ? "Success" : isPending ? "Pending" : "Failed"}
      </span>
    </span>
  );
}
