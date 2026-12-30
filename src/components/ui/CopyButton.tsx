"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";

export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <Tooltip content={copied ? "Copied" : label}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied" : label}
        className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--control-border-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] before:absolute before:-inset-2.5 md:before:hidden"
      >
        {copied ? (
          <Check className="h-3 w-3 text-[var(--status-success)]" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </button>
    </Tooltip>
  );
}
