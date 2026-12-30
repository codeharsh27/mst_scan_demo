import type { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
}

export function Panel({ children, className = "" }: PanelProps) {
  return (
    <div
      className={`rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-panel)] transition-colors duration-150 ${className}`}
      style={{
        backdropFilter: "blur(var(--panel-blur))",
        WebkitBackdropFilter: "blur(var(--panel-blur))",
      }}
    >
      {children}
    </div>
  );
}
