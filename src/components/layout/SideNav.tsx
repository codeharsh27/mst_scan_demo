"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowsLeftRight,
  CaretLeft,
  ChartBar,
  Code,
  Coins,
  Cube,
  GasPump,
  Gear,
  GitDiff,
  Graph,
  House,
  Repeat,
  SealCheck,
  ShareNetwork,
  ShieldCheck,
  Terminal,
  Users,
} from "@phosphor-icons/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

interface NavItem {
  label: string;
  href: string;
  icon: PhosphorIcon;
  external?: boolean;
}

interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

const SIDEBAR_STORAGE_KEY = "mst_sidebar_collapsed";

const HOME_ITEM: NavItem = {
  label: "Home",
  href: "/",
  icon: House,
};

const NAV_SECTIONS: NavSection[] = [
  {
    id: "blockchain",
    label: "Blockchain",
    items: [
      { label: "Transactions", href: "/txs", icon: ArrowsLeftRight },
      { label: "Internal transactions", href: "/internal-txs", icon: GitDiff },
      { label: "Blocks", href: "/blocks", icon: Cube },
      { label: "Top accounts", href: "/accounts", icon: Users },
      { label: "Verified contracts", href: "/verified-contracts", icon: ShieldCheck },
    ],
  },
  {
    id: "tokens",
    label: "Tokens",
    items: [
      { label: "Tokens", href: "/tokens", icon: Coins },
      { label: "Token transfers", href: "/token-transfers", icon: Repeat },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    items: [
      { label: "Charts & stats", href: "/stats", icon: ChartBar },
      { label: "Gas tracker", href: "/gas-tracker", icon: GasPump },
    ],
  },
  {
    id: "developers",
    label: "Developers",
    items: [
      { label: "REST API", href: "/api-docs", icon: Code },
      { label: "GraphQL", href: "/api-docs#graphql", icon: ShareNetwork },
      { label: "RPC API", href: "/api-docs#rpc", icon: Graph, external: true },
      { label: "Eth RPC API", href: "/api-docs#eth-rpc", icon: Terminal, external: true },
      { label: "Verify contract", href: "/verify-contract", icon: SealCheck },
    ],
  },
];

const SETTINGS_ITEM: NavItem = {
  label: "Settings",
  href: "/settings",
  icon: Gear,
};

interface TooltipState {
  label: string;
  left: number;
  top: number;
}

export function SideNav() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [pendingNav, setPendingNav] = useState<{
    target: string;
    from: string;
  } | null>(null);
  const initializedRef = useRef(false);

  // Force 72px icon sidebar between 768px and 1199px
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (max-width: 1199px)");
    const update = () => setIsTablet(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const effectiveCollapsed = isTablet || collapsed;

  // Restore saved collapse state without animating on initial page load
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    try {
      const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "true") {
        queueMicrotask(() => setCollapsed(true));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapsed = () => {
    setTooltip(null);
    setCanAnimate(true);
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Ctrl+B (or Cmd+B) keyboard shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleCollapsed();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Optimistic active state on click; cleared on browser back/forward
  const effectivePath =
    pendingNav && pendingNav.from === pathname ? pendingNav.target : pathname;

  useEffect(() => {
    const onPopState = () => setPendingNav(null);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const isItemActive = (href: string) => {
    if (href.includes("#")) return false;
    return effectivePath === href;
  };

  const showItemTooltip = (el: HTMLElement, label: string) => {
    const rect = el.getBoundingClientRect();
    setTooltip({
      label,
      left: rect.right + 10,
      top: rect.top + rect.height / 2,
    });
  };

  const renderNavLink = (
    item: NavItem,
    isCollapsed: boolean,
    isDesktop: boolean,
    onClick?: () => void
  ) => {
    const Icon = item.icon;
    const active = isItemActive(item.href);
    const isHovered = isDesktop && hoveredHref === item.href && !active;

    return (
      <Link
        key={item.label}
        href={item.href}
        onClick={() => {
          setTooltip(null);
          setHoveredHref(null);
          if (!item.href.includes("#") && item.href !== pathname) {
            setPendingNav({ target: item.href, from: pathname });
          }
          onClick?.();
        }}
        onMouseEnter={(e) => {
          if (!isDesktop) return;
          setHoveredHref(item.href);
          if (isCollapsed) {
            showItemTooltip(e.currentTarget, item.label);
          }
        }}
        onMouseLeave={() => {
          if (isDesktop) setTooltip(null);
        }}
        onFocus={(e) => {
          if (!isDesktop) return;
          setHoveredHref(item.href);
          if (isCollapsed) {
            showItemTooltip(e.currentTarget, item.label);
          }
        }}
        onBlur={() => {
          if (isDesktop) {
            setTooltip(null);
            setHoveredHref(null);
          }
        }}
        aria-label={isCollapsed ? item.label : undefined}
        className={`relative mx-[14px] grid h-[44px] grid-cols-[44px_1fr] items-center rounded-[12px] text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
          active
            ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold"
            : isHovered
            ? "text-[var(--text-primary)] font-medium"
            : "text-[var(--text-secondary)] font-medium"
        }`}
      >
        {/* Gliding shared hover highlight (same style as search filter dropdown) */}
        {isHovered && (
          <motion.span
            layoutId="sidebar-hover-pill"
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 460, damping: 34 }
            }
            className="pointer-events-none absolute inset-0 rounded-[12px] bg-[var(--bg-hover)]"
          />
        )}

        {/* Fixed 44px icon column: center is 14 + 22 = 36px from sidebar left edge */}
        <motion.span
          animate={{
            x: isHovered && !shouldReduceMotion ? 2 : 0,
          }}
          transition={{ duration: 0.14 }}
          className="relative z-10 flex h-[44px] w-[44px] items-center justify-center"
        >
          <Icon
            size={20}
            weight={active ? "fill" : "regular"}
            aria-hidden="true"
          />
        </motion.span>

        {/* Label: opacity-only transition, never wraps */}
        <span
          aria-hidden={isCollapsed}
          className={`relative z-10 flex min-w-0 items-center gap-1 pr-3 whitespace-nowrap transition-opacity duration-150 ${
            isCollapsed ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <span className="truncate">{item.label}</span>
          {item.external && (
            <ArrowUpRight
              size={14}
              weight="regular"
              className="shrink-0 opacity-70"
              aria-hidden="true"
            />
          )}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Tablet (72px) & Desktop (72px <-> 240px) Sidebar; hidden under 768px */}
      <aside
        aria-label="Primary Sidebar"
        style={{ width: effectiveCollapsed ? 72 : 240 }}
        className={`relative z-50 hidden md:block md:self-stretch shrink-0 border-r border-[var(--border-sidebar)] bg-[var(--bg-sidebar)] max-[1199px]:!w-[72px] ${
          canAnimate
            ? "transition-[width] duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
            : ""
        }`}
      >
        <div
          className="sticky top-0 flex flex-col justify-between"
          style={{ height: "min(100dvh, 100%)" }}
        >
          {/* Single 28px round edge toggle centred on right border & 64px logo row (desktop >= 1200px) */}
          <button
            type="button"
            onClick={toggleCollapsed}
            onMouseEnter={(e) =>
              showItemTooltip(
                e.currentTarget,
                effectiveCollapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"
              )
            }
            onMouseLeave={() => setTooltip(null)}
            onFocus={(e) =>
              showItemTooltip(
                e.currentTarget,
                effectiveCollapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"
              )
            }
            onBlur={() => setTooltip(null)}
            aria-label={effectiveCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!effectiveCollapsed}
            className="absolute -right-[16px] top-[16px] z-50 hidden min-[1200px]:flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-secondary-btn)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm transition-colors duration-150 hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <CaretLeft
              size={16}
              weight="bold"
              className={`transition-transform duration-200 motion-reduce:transition-none ${
                effectiveCollapsed ? "rotate-180" : "rotate-0"
              }`}
              aria-hidden="true"
            />
          </button>

          {/* Inner clipped column for logo + menu */}
          <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden">
            {/* Logo row (h-16): same mx-[14px] + 44px first column => center at 36px */}
            <div className="flex h-16 shrink-0 items-center border-b border-[var(--border-subtle)]">
              <Link
                href="/"
                onClick={() => {
                  if (pathname !== "/") {
                    setPendingNav({ target: "/", from: pathname });
                  }
                }}
                className="mx-[14px] grid h-[44px] grid-cols-[44px_1fr] items-center rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                title="MST Explorer Home"
              >
                <span className="flex h-[44px] w-[44px] items-center justify-center">
                  <Image
                    src="/logo.png"
                    alt="MST Explorer Logo"
                    width={24}
                    height={24}
                    className="h-6 w-6 shrink-0 object-contain"
                  />
                </span>
                <span
                  aria-hidden={effectiveCollapsed}
                  className={`whitespace-nowrap pr-3 text-[14px] font-bold tracking-tight text-[var(--text-primary)] transition-opacity duration-150 max-[1199px]:opacity-0 ${
                    effectiveCollapsed ? "pointer-events-none opacity-0" : "opacity-100"
                  }`}
                >
                  MST Explorer
                </span>
              </Link>
            </div>

            <nav
              onMouseLeave={() => setHoveredHref(null)}
              className="sidebar-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden py-3 space-y-2"
            >
              <div>{renderNavLink(HOME_ITEM, effectiveCollapsed, true)}</div>

              {NAV_SECTIONS.map((section) => (
                <div key={section.id}>
                  {/* Fixed-height group header slot (h-6) -> thin divider when collapsed */}
                  <div className="relative mx-[14px] mb-0.5 flex h-6 items-center">
                    <p
                      aria-hidden={effectiveCollapsed}
                      className={`pl-[12px] whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)] transition-opacity duration-150 max-[1199px]:opacity-0 ${
                        effectiveCollapsed ? "opacity-0" : "opacity-100"
                      }`}
                    >
                      {section.label}
                    </p>
                    <div
                      aria-hidden={!effectiveCollapsed}
                      className={`pointer-events-none absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-[var(--border-subtle)] transition-opacity duration-150 max-[1199px]:opacity-100 ${
                        effectiveCollapsed ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map((item) =>
                      renderNavLink(item, effectiveCollapsed, true)
                    )}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          {/* Settings pinned at bottom */}
          <div
            onMouseLeave={() => setHoveredHref(null)}
            className="shrink-0 overflow-x-hidden border-t border-[var(--border-subtle)] py-2.5"
          >
            {renderNavLink(SETTINGS_ITEM, effectiveCollapsed, true)}
          </div>
        </div>
      </aside>

      {/* Portal Tooltip (never clipped by sidebar or scroll container) */}
      {typeof document !== "undefined" &&
        tooltip &&
        createPortal(
          <div
            role="tooltip"
            style={{
              left: tooltip.left,
              top: tooltip.top,
              transform: "translateY(-50%)",
            }}
            className="pointer-events-none fixed z-[9999] whitespace-nowrap rounded-lg border border-[var(--border-secondary-btn)] bg-[var(--tooltip-bg)] px-2.5 py-1 text-xs font-medium text-[var(--tooltip-text)] shadow-lg"
          >
            {tooltip.label}
          </div>,
          document.body
        )}
    </>
  );
}
