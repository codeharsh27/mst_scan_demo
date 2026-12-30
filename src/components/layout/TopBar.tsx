"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, ChevronDown, Loader2, Menu, Wallet, X } from "lucide-react";
import {
  ArrowUpRight,
  ArrowsLeftRight,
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
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { useNetwork } from "@/components/providers/NetworkProvider";
import { getChainConfig, type NetworkId } from "@/lib/network";

const NETWORKS: Array<{ id: NetworkId; label: string; fullLabel: string }> = [
  { id: "mainnet", label: "Mainnet", fullLabel: "MST Mainnet" },
  { id: "testnet", label: "Testnet", fullLabel: "MST Testnet" },
];

interface NavItem {
  label: string;
  href: string;
  icon: PhosphorIcon;
  external?: boolean;
}

interface NavGroup {
  id: "blockchain" | "tokens" | "insights" | "developers" | "more";
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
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
  {
    id: "more",
    label: "More",
    items: [{ label: "Settings", href: "/settings", icon: Gear }],
  },
];

type SectionKey = "home" | NavGroup["id"];

function getSectionForPath(pathname: string): SectionKey {
  if (pathname === "/") return "home";
  for (const group of NAV_GROUPS) {
    if (
      group.items.some((item) => {
        const base = item.href.split("#")[0];
        return base && pathname === base;
      })
    ) {
      return group.id;
    }
  }
  if (pathname.startsWith("/tx/") || pathname.startsWith("/block/") || pathname.startsWith("/address/")) {
    return "blockchain";
  }
  return "home";
}

type WalletPhase = "idle" | "connecting" | "connected" | "rejected";

function AnimatedWalletIcon({ hovered }: { hovered: boolean }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      className="h-4 w-4 md:h-3.5 md:w-3.5 shrink-0"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="4.5"
        width="14"
        height="10.5"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <motion.path
        d="M3.5 4.5L12.5 2.4C13.3 2.2 14 2.8 14 3.6V4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        style={{ originX: "3.5px", originY: "4.5px" }}
        animate={{ rotate: hovered ? -14 : 0 }}
        transition={{ duration: 0.16 }}
      />
      <circle cx="12.5" cy="9.8" r="1" fill="currentColor" />
    </svg>
  );
}

export function TopBar() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { network, switchNetwork } = useNetwork();
  const chainConfig = getChainConfig(network);

  const networkRef = useRef<HTMLDivElement>(null);
  const networkBtnRef = useRef<HTMLButtonElement>(null);
  const navRowRef = useRef<HTMLDivElement>(null);

  const [networkOpen, setNetworkOpen] = useState(false);
  const [dotPulseKey, setDotPulseKey] = useState(0);
  const [openMenu, setOpenMenu] = useState<NavGroup["id"] | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingSection, setPendingSection] = useState<{
    section: SectionKey;
    from: string;
  } | null>(null);

  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [walletPhase, setWalletPhase] = useState<WalletPhase>("idle");
  const [showTick, setShowTick] = useState(false);
  const [walletHovered, setWalletHovered] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);

  const selectedNetwork =
    NETWORKS.find((n) => n.id === network) ?? NETWORKS[0];

  const activeSection: SectionKey =
    pendingSection && pendingSection.from === pathname
      ? pendingSection.section
      : getSectionForPath(pathname);

  useEffect(() => {
    const onPopState = () => {
      setPendingSection(null);
      setOpenMenu(null);
      setDrawerOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNetworkOpen(false);
        setOpenMenu(null);
        setDrawerOpen(false);
        setWalletModalOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (networkRef.current && !networkRef.current.contains(e.target as Node)) {
        setNetworkOpen(false);
      }
      if (navRowRef.current && !navRowRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  const triggerConnectedSequence = (addr: string) => {
    setConnectedAddress(addr);
    setWalletPhase("connected");
    setShowTick(true);
    setTimeout(() => setShowTick(false), 750);
  };

  const handleConnectWallet = async () => {
    if (walletPhase === "connecting") return;

    const eth = (
      window as unknown as {
        ethereum?: { request: (args: { method: string }) => Promise<string[]> };
      }
    ).ethereum;

    if (eth) {
      setWalletPhase("connecting");
      try {
        const accounts = await eth.request({ method: "eth_requestAccounts" });
        if (accounts?.[0]) {
          triggerConnectedSequence(accounts[0]);
          setWalletModalOpen(false);
          return;
        }
      } catch {
        setWalletPhase("rejected");
        setTimeout(() => setWalletPhase("idle"), 2400);
        return;
      }
    }
    setWalletModalOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 shrink-0 border-b border-[var(--border-subtle)] bg-transparent backdrop-blur-md transition-colors duration-150">
        {/* ROW 1: Logo (+ Testnet tag) | Wide Search | Network Switcher, Theme Toggle, Connect Wallet */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5 px-3 py-2.5 md:h-16 md:flex-nowrap md:gap-4 md:px-6 md:py-0">
          {/* Left: Hamburger (< 1024px) + Logo + Testnet Tag */}
          <div className="order-1 flex shrink-0 items-center gap-1.5 md:gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-11 w-11 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-full border border-[var(--control-border)] bg-[var(--bg-secondary-btn)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--control-border-hover)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link
              href="/"
              onClick={() => {
                if (pathname !== "/") {
                  setPendingSection({ section: "home", from: pathname });
                }
              }}
              className="flex min-h-[44px] md:min-h-0 items-center gap-1.5 md:gap-2 rounded-lg pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              aria-label="MST Explorer Home"
            >
              <Image
                src="/logo.png"
                alt="MST Explorer Logo"
                width={24}
                height={24}
                className="h-6 w-6 shrink-0 object-contain"
              />
              <span className="text-[14px] md:text-[15px] font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                MST{" "}
                <span className={network === "testnet" ? "hidden sm:inline" : ""}>
                  Explorer
                </span>
              </span>
              {network === "testnet" && (
                <span className="inline-flex items-center rounded-full border border-[#FF7A66]/35 bg-[#FF7A66]/15 px-1.5 md:px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#C2412D] dark:text-[#FF9A8A]">
                  Testnet
                </span>
              )}
            </Link>
          </div>

          {/* Center: Wide Search Pill */}
          <div className="order-3 flex w-full items-center min-w-0 md:order-2 md:flex-1 md:justify-center">
            <HeaderSearch />
          </div>

          {/* Right: Network Switcher + Theme Toggle + Connect Wallet */}
          <div className="order-2 flex shrink-0 items-center gap-1.5 md:order-3 md:gap-2">
            {/* Network Switcher */}
            <div ref={networkRef} className="relative">
              <motion.button
                ref={networkBtnRef}
                type="button"
                onClick={() => setNetworkOpen((o) => !o)}
                onMouseEnter={() => setDotPulseKey((k) => k + 1)}
                aria-expanded={networkOpen}
                aria-label={`Select network (${selectedNetwork.fullLabel})`}
                whileHover={
                  shouldReduceMotion
                    ? { opacity: 0.9 }
                    : { y: -1, boxShadow: "0 4px 12px rgba(20,20,20,0.10)" }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="flex h-11 min-w-[44px] md:h-10 md:min-w-0 items-center justify-center gap-1.5 md:gap-2 rounded-full border border-[var(--control-border)] bg-[var(--bg-secondary-btn)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--control-border-hover)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <motion.span
                  key={`${selectedNetwork.id}-${dotPulseKey}`}
                  initial={
                    dotPulseKey > 0 && !shouldReduceMotion
                      ? { scale: 1, opacity: 1 }
                      : false
                  }
                  animate={
                    dotPulseKey > 0 && !shouldReduceMotion
                      ? { scale: [1, 1.45, 1], opacity: [1, 0.7, 1] }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.35 }}
                  className={`h-2 w-2 rounded-full transition-colors duration-200 ${
                    selectedNetwork.id === "mainnet"
                      ? "bg-[var(--status-success)]"
                      : "bg-[var(--status-pending)]"
                  }`}
                />

                <span className="hidden md:inline-block overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={selectedNetwork.id}
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                      }
                      animate={
                        shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                      }
                      exit={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                      }
                      transition={{ duration: 0.15 }}
                      className="inline-block"
                    >
                      {selectedNetwork.label}
                    </motion.span>
                  </AnimatePresence>
                </span>

                <motion.span
                  animate={{ rotate: networkOpen ? 180 : 0 }}
                  transition={{ duration: 0.16 }}
                  className="hidden md:inline-flex items-center"
                >
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                </motion.span>
              </motion.button>

              <AnimatePresence>
                {networkOpen && (
                  <motion.div
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.94, y: -4 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, scale: 1, y: 0 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.95, y: -4 }
                    }
                    transition={{ duration: 0.15 }}
                    style={{ transformOrigin: "top right" }}
                    className="absolute right-0 top-12 z-50 w-44 rounded-[14px] border border-[var(--border-secondary-btn)] bg-[var(--bg-surface)] p-1 shadow-lg"
                  >
                    {NETWORKS.map((net, idx) => (
                      <motion.button
                        key={net.id}
                        type="button"
                        initial={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -4 }
                        }
                        animate={
                          shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                        }
                        transition={
                          shouldReduceMotion
                            ? { duration: 0.12 }
                            : { delay: idx * 0.03, duration: 0.14 }
                        }
                        onClick={() => {
                          setNetworkOpen(false);
                          switchNetwork(net.id, networkBtnRef.current);
                        }}
                        className={`flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs transition-colors duration-150 ${
                          network === net.id
                            ? "bg-[var(--bg-hover)] font-semibold text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            net.id === "mainnet"
                              ? "bg-[var(--status-success)]"
                              : "bg-[var(--status-pending)]"
                          }`}
                        />
                        <span>{net.fullLabel}</span>
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <ThemeToggle />

            {/* Connect Wallet Button */}
            <div className="relative">
              <motion.button
                type="button"
                layout
                onClick={handleConnectWallet}
                onMouseEnter={() => {
                  setWalletHovered(true);
                  setSweepKey((k) => k + 1);
                }}
                onMouseLeave={() => setWalletHovered(false)}
                whileHover={
                  shouldReduceMotion
                    ? { opacity: 0.9 }
                    : { y: -1, boxShadow: "0 6px 16px rgba(20,20,20,0.16)" }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                animate={
                  walletPhase === "rejected" && !shouldReduceMotion
                    ? { x: [0, -5, 5, -3, 3, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.15 }}
                aria-label={connectedAddress ? `Wallet ${connectedAddress}` : "Connect Wallet"}
                className="relative inline-flex h-11 min-w-[44px] md:h-10 md:min-w-0 items-center justify-center gap-2 overflow-hidden rounded-full bg-[var(--btn-primary-bg)] px-3 md:px-4 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {!shouldReduceMotion && sweepKey > 0 && (
                  <motion.span
                    key={sweepKey}
                    aria-hidden="true"
                    initial={{ x: "-120%", opacity: 0.55 }}
                    animate={{ x: "160%", opacity: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-10 -skew-x-20 bg-white/30"
                  />
                )}

                <AnimatePresence mode="wait" initial={false}>
                  {walletPhase === "connecting" ? (
                    <motion.span
                      key="connecting"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span className="hidden md:inline">Connecting...</span>
                    </motion.span>
                  ) : connectedAddress && showTick ? (
                    <motion.span
                      key="tick"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                        <motion.path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.25 }}
                        />
                      </svg>
                      <span className="hidden md:inline">Connected</span>
                    </motion.span>
                  ) : connectedAddress ? (
                    <motion.span
                      key="connected-addr"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="inline-flex items-center gap-2"
                    >
                      <span className="h-4 w-4 rounded-full bg-[var(--accent-link)]/30 ring-1 ring-[var(--accent-link)]" />
                      <span className="font-mono hidden md:inline">
                        {connectedAddress.slice(0, 6)}...{connectedAddress.slice(-4)}
                      </span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex items-center gap-2"
                    >
                      <AnimatedWalletIcon hovered={walletHovered && !shouldReduceMotion} />
                      <span className="hidden md:inline">Connect Wallet</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <AnimatePresence>
                {walletPhase === "rejected" && (
                  <motion.div
                    role="status"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 z-50 whitespace-nowrap rounded-[10px] border border-[var(--status-failed)]/30 bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--status-failed)] shadow-lg"
                  >
                    Connection rejected in wallet.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ROW 2 (Desktop >= 1024px): Home, Blockchain▾, Tokens▾, Insights▾, Developers▾, More▾ */}
        <nav
          ref={navRowRef}
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 border-t border-[var(--border-subtle)] px-6 py-1.5"
        >
          {/* Home link */}
          <Link
            href="/"
            onClick={() => {
              setOpenMenu(null);
              if (pathname !== "/") {
                setPendingSection({ section: "home", from: pathname });
              }
            }}
            className={`relative inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
              activeSection === "home"
                ? "text-[var(--btn-primary-text)] font-semibold"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            {activeSection === "home" && (
              <motion.span
                layoutId="top-nav-active-pill"
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 460, damping: 34 }
                }
                className="pointer-events-none absolute inset-0 rounded-full bg-[var(--btn-primary-bg)]"
              />
            )}
            <House
              size={15}
              weight={activeSection === "home" ? "fill" : "regular"}
              className="relative z-10"
              aria-hidden="true"
            />
            <span className="relative z-10">Home</span>
          </Link>

          {/* Dropdown groups */}
          {NAV_GROUPS.map((group) => {
            const isActive = activeSection === group.id;
            const isOpen = openMenu === group.id;

            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === group.id ? null : group.id))}
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  className={`relative inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                    isActive
                      ? "text-[var(--btn-primary-text)] font-semibold"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-active-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 460, damping: 34 }
                      }
                      className="pointer-events-none absolute inset-0 rounded-full bg-[var(--btn-primary-bg)]"
                    />
                  )}
                  <span className="relative z-10">{group.label}</span>
                  <ChevronDown
                    className={`relative z-10 h-3.5 w-3.5 transition-transform duration-150 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      role="menu"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.96, y: -4 }
                      }
                      animate={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 1, scale: 1, y: 0 }
                      }
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.96, y: -4 }
                      }
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      style={{ transformOrigin: "top left" }}
                      className="absolute left-0 top-10 z-50 min-w-[210px] rounded-[14px] border border-[var(--border-secondary-btn)] bg-[var(--bg-surface)] p-1.5 shadow-xl"
                    >
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const itemActive =
                          !item.href.includes("#") && pathname === item.href;

                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            role="menuitem"
                            onClick={() => {
                              setOpenMenu(null);
                              if (!item.href.includes("#") && item.href !== pathname) {
                                setPendingSection({
                                  section: group.id,
                                  from: pathname,
                                });
                              }
                            }}
                            className={`flex items-center justify-between gap-2 rounded-[10px] px-2.5 py-2 text-xs transition-colors duration-150 ${
                              itemActive
                                ? "bg-[var(--bg-hover)] font-semibold text-[var(--text-primary)]"
                                : "font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon
                                size={16}
                                weight={itemActive ? "fill" : "regular"}
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </span>
                            {item.external && (
                              <ArrowUpRight
                                size={13}
                                weight="regular"
                                className="opacity-60"
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>
      </header>

      {/* Drawer under 1024px */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-xs"
            />
            <motion.aside
              aria-label="Navigation Drawer"
              initial={shouldReduceMotion ? { opacity: 0 } : { x: "-100%" }}
              animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "-100%" }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="relative z-10 flex h-full w-[260px] max-w-[85vw] flex-col bg-[var(--bg-surface)] shadow-2xl overflow-y-auto"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2"
                >
                  <Image
                    src="/logo.png"
                    alt="MST Explorer Logo"
                    width={24}
                    height={24}
                    className="h-6 w-6 object-contain"
                  />
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    MST Explorer
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 p-3">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className={`flex min-h-[44px] items-center gap-2.5 rounded-[10px] px-3 text-xs ${
                    pathname === "/"
                      ? "bg-[var(--btn-primary-bg)] font-semibold text-[var(--btn-primary-text)]"
                      : "font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  <House size={18} weight={pathname === "/" ? "fill" : "regular"} />
                  <span>Home</span>
                </Link>

                {NAV_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p className="mb-1 px-3 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {group.label}
                    </p>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active =
                          !item.href.includes("#") && pathname === item.href;

                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setDrawerOpen(false)}
                            className={`flex min-h-[44px] items-center justify-between rounded-[10px] px-3 text-xs ${
                              active
                                ? "bg-[var(--btn-primary-bg)] font-semibold text-[var(--btn-primary-text)]"
                                : "font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon
                                size={18}
                                weight={active ? "fill" : "regular"}
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </span>
                            {item.external && (
                              <ArrowUpRight size={13} className="opacity-60" />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Wallet Modal */}
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            onClick={() => setWalletModalOpen(false)}
            className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-xs"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Connect Wallet"
            className="relative z-10 w-full max-w-sm rounded-[24px] border border-[var(--border-panel)] bg-[var(--bg-surface)] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[var(--accent-link)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Connect Wallet
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWalletModalOpen(false)}
                aria-label="Close wallet dialog"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                No browser EVM wallet extension was detected. Install MetaMask or
                connect a Web3 wallet to interact with {chainConfig.fullLabel} (Chain ID{" "}
                {chainConfig.chainIdDec}).
              </p>

              <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-hover)] p-3 text-xs">
                <p className="font-medium text-[var(--text-primary)]">
                  {chainConfig.fullLabel} RPC
                </p>
                <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                  {chainConfig.rpcUrl}
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWalletModalOpen(false)}
                className="rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerConnectedSequence("0x0000000000000000000000000000000000001000");
                  setWalletModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--btn-primary-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Preview Connected</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
