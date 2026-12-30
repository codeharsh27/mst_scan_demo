"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function EmptyState({
  title = "No records found",
  description = "Try adjusting your filters or check back shortly.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <Inbox className="mb-2.5 h-8 w-8 text-[var(--text-muted)]" strokeWidth={1.5} />
      <p className="text-sm font-medium text-[var(--text-primary)]">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">{description}</p>
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  description = "The explorer API is temporarily unreachable.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <AlertTriangle className="mb-2.5 h-8 w-8 text-[var(--accent-link)]" strokeWidth={1.5} />
      <p className="text-sm font-medium text-[var(--text-primary)]">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">{description}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ className = "h-4 w-24" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-[6px] bg-[var(--bg-tag)] ${className}`}
      aria-hidden="true"
    />
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  const [visible, setVisible] = useState(false);

  // Show skeleton only if loading takes over 200ms
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) {
    return <div className="min-h-[320px]" aria-busy="true" />;
  }

  return (
    <div className="divide-y divide-[var(--border-subtle)] px-4" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex h-[56px] items-center justify-between gap-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20 hidden sm:block" />
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-5 w-20 rounded-full hidden md:block" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
