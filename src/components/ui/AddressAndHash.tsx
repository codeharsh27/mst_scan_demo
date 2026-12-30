import Link from "next/link";
import { truncateAddress, truncateHash } from "@/lib/utils/format";
import { CopyButton } from "@/components/ui/CopyButton";
import { Tooltip } from "@/components/ui/Tooltip";

const COPY_OVERLAY_HASH_CLASS =
  "pointer-events-none absolute right-0 top-1/2 z-10 -translate-y-1/2 opacity-0 transition-opacity duration-150 group-hover/hash:pointer-events-auto group-hover/hash:opacity-100 group-focus-within/hash:pointer-events-auto group-focus-within/hash:opacity-100 max-md:static max-md:ml-1 max-md:translate-y-0 max-md:pointer-events-auto max-md:opacity-100 [@media(hover:none)]:static [@media(hover:none)]:ml-1 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100";

const COPY_OVERLAY_ADDR_CLASS =
  "pointer-events-none absolute right-0 top-1/2 z-10 -translate-y-1/2 opacity-0 transition-opacity duration-150 group-hover/addr:pointer-events-auto group-hover/addr:opacity-100 group-focus-within/addr:pointer-events-auto group-focus-within/addr:opacity-100 max-md:static max-md:ml-1 max-md:translate-y-0 max-md:pointer-events-auto max-md:opacity-100 [@media(hover:none)]:static [@media(hover:none)]:ml-1 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100";

export function Hash({
  hash,
  href,
  start = 8,
  end = 4,
}: {
  hash: string;
  href?: string;
  start?: number;
  end?: number;
}) {
  const target = href ?? `/tx/${hash}`;
  return (
    <span className="group/hash relative inline-flex items-center">
      <Tooltip content={hash}>
        <Link
          href={target}
          className="font-mono text-xs font-medium text-[var(--accent-link)] hover:underline"
        >
          {truncateHash(hash, start, end)}
        </Link>
      </Tooltip>
      <span className={COPY_OVERLAY_HASH_CLASS}>
        <span className="inline-flex rounded-md bg-[var(--bg-panel)]/95 shadow-sm ring-1 ring-[var(--border-subtle)] backdrop-blur-sm">
          <CopyButton text={hash} label="Copy hash" />
        </span>
      </span>
    </span>
  );
}

export function Address({
  address,
  label,
  start = 6,
  end = 4,
}: {
  address: string;
  label?: string | null;
  start?: number;
  end?: number;
}) {
  if (!address) {
    return <span className="text-xs text-[var(--text-secondary)]">Contract</span>;
  }

  return (
    <span className="group/addr relative inline-flex items-center">
      <Tooltip content={address}>
        <Link
          href={`/address/${address}`}
          className="font-mono text-xs font-medium text-[var(--accent-link)] hover:underline"
        >
          {label ? label : truncateAddress(address, start, end)}
        </Link>
      </Tooltip>
      <span className={COPY_OVERLAY_ADDR_CLASS}>
        <span className="inline-flex rounded-md bg-[var(--bg-panel)]/95 shadow-sm ring-1 ring-[var(--border-subtle)] backdrop-blur-sm">
          <CopyButton text={address} label="Copy address" />
        </span>
      </span>
    </span>
  );
}
