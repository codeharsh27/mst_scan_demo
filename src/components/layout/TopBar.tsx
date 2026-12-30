"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, ChevronDown, Loader2, Wallet, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HeaderSearch } from "@/components/layout/HeaderSearch";

const NETWORKS = [
  { id: "mst-mainnet", label: "Mainnet", fullLabel: "MST Mainnet" },
  { id: "mst-testnet", label: "Testnet", fullLabel: "MST Testnet" },
] as const;

type WalletPhase = "idle" | "connecting" | "connected" | "rejected";

function AnimatedWalletIcon({ hovered }: { hovered: boolean }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      className="h-4 w-4 md:h-3.5 md:w-3.5 shrink-0"
      aria-hidden="true"
    >
      {/* Wallet body */}
      <rect
        x="2"
        y="4.5"
        width="14"
        height="10.5"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Wallet flap that opens on hover */}
      <motion.path
        d="M3.5 4.5L12.5 2.4C13.3 2.2 14 2.8 14 3.6V4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        style={{ originX: "3.5px", originY: "4.5px" }}
        animate={{ rotate: hovered ? -14 : 0 }}
        transition={{ duration: 0.16 }}
      />
      {/* Clasp dot */}
      <circle cx="12.5" cy="9.8" r="1" fill="currentColor" />
    </svg>
  );
}

export function TopBar() {
  const shouldReduceMotion = useReducedMotion();
  const networkRef = useRef<HTMLDivElement>(null);

  const [selectedNetwork, setSelectedNetwork] = useState<(typeof NETWORKS)[number]>(NETWORKS[0]);
  const [networkOpen, setNetworkOpen] = useState(false);
  const [dotPulseKey, setDotPulseKey] = useState(0);

  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [walletPhase, setWalletPhase] = useState<WalletPhase>("idle");
  const [showTick, setShowTick] = useState(false);
  const [walletHovered, setWalletHovered] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNetworkOpen(false);
        setWalletModalOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (networkRef.current && !networkRef.current.contains(e.target as Node)) {
        setNetworkOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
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
      <header className="relative z-40 flex shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-2.5 px-3 py-2.5 md:h-16 md:flex-nowrap md:gap-3 md:px-6 md:py-0">
        {/* Mobile Logo (< 768px) */}
        <Link
          href="/"
          className="order-1 flex min-h-[44px] items-center gap-2 rounded-lg pr-1 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          aria-label="MST Explorer Home"
        >
          <Image
            src="/logo.png"
            alt="MST Explorer Logo"
            width={24}
            height={24}
            className="h-6 w-6 shrink-0 object-contain"
          />
          <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)]">
            MST Explorer
          </span>
        </Link>

        {/* Search Pill: full-width second row on mobile, left-aligned on >= 768px */}
        <div className="order-3 flex w-full items-center gap-2 min-w-0 md:order-1 md:flex-1">
          <HeaderSearch />
        </div>

        {/* Right: Network Switcher + Theme Toggle + Connect Wallet */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 md:gap-2">
          {/* Network Switcher */}
          <div ref={networkRef} className="relative">
            <motion.button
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
              {/* Single-pulse status dot on hover */}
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
                  selectedNetwork.id === "mst-mainnet"
                    ? "bg-[var(--status-success)]"
                    : "bg-[var(--status-pending)]"
                }`}
              />

              {/* Sliding label on network change */}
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

              {/* Rotating chevron */}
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
                        setSelectedNetwork(net);
                        setNetworkOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs transition-colors duration-150 ${
                        selectedNetwork.id === net.id
                          ? "bg-[var(--bg-hover)] font-semibold text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          net.id === "mst-mainnet"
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
              {/* Single light sweep on hover */}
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
                    <span>Connecting...</span>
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
                    <span>Connected</span>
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
                    <span className="font-mono">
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
                  Connection rejected
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Wallet Connect Modal */}
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-surface)] p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[var(--accent-link)]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Connect Wallet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWalletModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-4 text-xs text-[var(--text-secondary)]">
              Connect an EVM-compatible wallet to interact with MST Mainnet (Chain ID: 4646).
            </p>
            <div className="space-y-2">
              {["MetaMask", "Rabby Wallet", "WalletConnect"].map((provider) => (
                <button
                  key={provider}
                  type="button"
                  onClick={() => {
                    setWalletModalOpen(false);
                    triggerConnectedSequence(
                      "0x796511C921F9AAf33a6797c66487ff3BFda695d0"
                    );
                  }}
                  className="flex w-full items-center justify-between rounded-[12px] border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-link)] hover:bg-[var(--bg-hover)]"
                >
                  <span>{provider}</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
