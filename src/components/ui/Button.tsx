import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  children: ReactNode;
}

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-[8px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-link)] disabled:opacity-50 disabled:pointer-events-none";
  const sizes = {
    sm: "h-8 px-2.5 text-xs",
    md: "h-9 px-3.5 text-xs",
  };
  const variants = {
    primary:
      "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold hover:bg-[var(--btn-primary-hover)]",
    secondary:
      "border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
    ghost:
      "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]",
  };

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
