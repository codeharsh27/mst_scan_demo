"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowsLeftRight,
  ChartBar,
  Code,
  Coins,
  Cube,
  DotsThreeOutline,
  GasPump,
  Gear,
  GitDiff,
  House,
  Repeat,
  SealCheck,
  ShieldCheck,
  Users,
  X,
} from "@phosphor-icons/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

type TabId = "home" | "txs" | "blocks" | "tokens" | "more";

interface TabItem {
  id: TabId;
  label: string;
  href?: string;
  icon: PhosphorIcon;
}

interface SheetItem {
  label: string;
  href: string;
  icon: PhosphorIcon;
}

const PRIMARY_TABS: TabItem[] = [
  { id: "home", label: "Home", href: "/", icon: House },
  { id: "txs", label: "Txns", href: "/txs", icon: ArrowsLeftRight },
  { id: "blocks", label: "Blocks", href: "/blocks", icon: Cube },
  { id: "tokens", label: "Tokens", href: "/tokens", icon: Coins },
  { id: "more", label: "More", icon: DotsThreeOutline },
];

const MORE_ITEMS: SheetItem[] = [
  { label: "Internal transactions", href: "/internal-txs", icon: GitDiff },
  { label: "Top accounts", href: "/accounts", icon: Users },
  { label: "Verified contracts", href: "/verified-contracts", icon: ShieldCheck },
  { label: "Token transfers", href: "/token-transfers", icon: Repeat },
  { label: "Charts", href: "/stats", icon: ChartBar },
  { label: "Gas tracker", href: "/gas-tracker", icon: GasPump },
  { label: "API pages", href: "/api-docs", icon: Code },
  { label: "Verify contract", href: "/verify-contract", icon: SealCheck },
  { label: "Settings", href: "/settings", icon: Gear },
];

const MORE_ROUTES = new Set(MORE_ITEMS.map((item) => item.href));

function getTabForPath(pathname: string): TabId {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/txs") || pathname.startsWith("/tx/")) return "txs";
  if (pathname.startsWith("/blocks") || pathname.startsWith("/block/")) return "blocks";
  if (pathname.startsWith("/tokens")) return "tokens";
  if (MORE_ROUTES.has(pathname)) return "more";
  return "home";
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [moreOpen, setMoreOpen] = useState(false);
  const [pendingNav, setPendingNav] = useState<{
    tab: TabId;
    fromPath: string;
  } | null>(null);

  // Clear optimistic tab on browser back/forward
  useEffect(() => {
    const onPopState = () => {
      setPendingNav(null);
      setMoreOpen(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moreOpen]);

  const routeTab = getTabForPath(pathname);
  const activeTab =
    pendingNav && pendingNav.fromPath === pathname ? pendingNav.tab : routeTab;
  const highlightedTab: TabId = moreOpen ? "more" : activeTab;

  return (
    <>
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[#FFFFFF] dark:bg-[#1C1917] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-stretch">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = highlightedTab === tab.id;
            const isMoreOpenTab = tab.id === "more" && moreOpen;

            const content = (
              <motion.div
                whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                className="flex h-full w-full flex-col items-center justify-center gap-1"
              >
                {/* 56x32px icon area with sliding pill behind the icon only */}
                <div className="relative flex h-8 w-14 items-center justify-center">
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-icon-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 500, damping: 35 }
                      }
                      className="pointer-events-none absolute inset-0 rounded-full bg-[#1A1716] dark:bg-[#F3EFEC]"
                    />
                  )}

                  <motion.span
                    key={`${tab.id}-${isActive ? "active" : "idle"}-${isMoreOpenTab ? "x" : "dots"}`}
                    initial={
                      isActive && !shouldReduceMotion
                        ? { scale: 0.8 }
                        : false
                    }
                    animate={{ scale: 1 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 30 }
                    }
                    className={`relative z-10 inline-flex items-center justify-center transition-colors duration-150 ${
                      isActive
                        ? "text-[#FFFFFF] dark:text-[#1A1716]"
                        : "text-[#736A65]"
                    }`}
                  >
                    {isMoreOpenTab ? (
                      <X size={22} weight="bold" aria-hidden="true" />
                    ) : (
                      <Icon
                        size={22}
                        weight={isActive ? "fill" : "regular"}
                        aria-hidden="true"
                      />
                    )}
                  </motion.span>
                </div>

                {/* 11px label centred below with 4px gap */}
                <span
                  className={`text-[11px] leading-none transition-colors duration-150 ${
                    isActive
                      ? "font-semibold text-[#1A1716] dark:text-[#F3EFEC]"
                      : "font-medium text-[#736A65]"
                  }`}
                >
                  {tab.label}
                </span>
              </motion.div>
            );

            if (tab.href) {
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  onClick={() => {
                    setMoreOpen(false);
                    if (tab.href !== pathname) {
                      setPendingNav({ tab: tab.id, fromPath: pathname });
                    }
                  }}
                  aria-current={isActive ? "page" : undefined}
                  style={{ WebkitTapHighlightColor: "transparent" }}
                  className="flex h-full w-full items-center justify-center select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
                >
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMoreOpen((o) => !o)}
                aria-expanded={moreOpen}
                aria-haspopup="dialog"
                style={{ WebkitTapHighlightColor: "transparent" }}
                className="flex h-full w-full items-center justify-center select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
              >
                {content}
              </button>
            );
          })}
        </div>
      </nav>

      {/* More Bottom Sheet (drag down to close) */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 z-50 bg-[var(--bg-overlay)] md:hidden"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="More navigation links"
              initial={shouldReduceMotion ? { opacity: 0 } : { y: "100%" }}
              animate={shouldReduceMotion ? { opacity: 1 } : { y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { y: "100%" }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.15 }
                  : { type: "spring", stiffness: 420, damping: 36 }
              }
              drag={shouldReduceMotion ? false : "y"}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.45 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 75 || info.velocity.y > 380) {
                  setMoreOpen(false);
                }
              }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[82dvh] overflow-y-auto rounded-t-[24px] border-t border-[var(--border-panel)] bg-[#FFFFFF] dark:bg-[#1C1917] px-4 pt-2.5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-2xl md:hidden"
            >
              {/* Drag Handle */}
              <div className="mb-3 flex items-center justify-between">
                <span className="w-11" aria-hidden="true" />
                <div
                  aria-hidden="true"
                  className="h-1.5 w-10 rounded-full bg-[var(--border-subtle)]"
                />
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close menu"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <X size={18} weight="regular" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-1">
                {MORE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        setMoreOpen(false);
                        if (item.href !== pathname) {
                          setPendingNav({ tab: "more", fromPath: pathname });
                        }
                      }}
                      style={{ WebkitTapHighlightColor: "transparent" }}
                      className={`flex min-h-[44px] items-center gap-3 rounded-[12px] px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        active
                          ? "bg-[#1A1716] text-[#FFFFFF] dark:bg-[#F3EFEC] dark:text-[#1A1716] font-semibold"
                          : "font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                      }`}
                    >
                      <Icon
                        size={20}
                        weight={active ? "fill" : "regular"}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
