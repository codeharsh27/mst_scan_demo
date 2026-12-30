"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";

export function Dropdown({
  open,
  children,
  align = "right",
}: {
  open: boolean;
  children: ReactNode;
  align?: "left" | "right";
}) {
  if (!open) return null;
  return (
    <div
      className={`absolute top-full z-50 mt-1.5 min-w-[180px] rounded-[14px] border border-[var(--border-secondary-btn)] bg-[var(--bg-surface)] p-1.5 shadow-lg ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      {children}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-surface)] p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({
  message,
  visible,
}: {
  message: string;
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 rounded-[10px] border border-[var(--border-secondary-btn)] bg-[var(--tooltip-bg)] px-3.5 py-2 text-xs font-medium text-[var(--tooltip-text)] shadow-lg"
    >
      {message}
    </div>
  );
}
