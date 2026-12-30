"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import {
  Check,
  ChevronDown,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  ArrowsLeftRight,
  ClockCounterClockwise,
  Coins,
  Cube,
  FileCode,
  Globe,
  SquaresFour,
  Wallet,
} from "@phosphor-icons/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { useNetwork } from "@/components/providers/NetworkProvider";
import { getApiBaseUrl } from "@/lib/network";

const FILTERS: ReadonlyArray<{
  label:
    | "All Filters"
    | "Addresses"
    | "Txn Hash"
    | "Block"
    | "Token"
    | "Domain Name";
  icon: PhosphorIcon;
}> = [
  { label: "All Filters", icon: SquaresFour },
  { label: "Addresses", icon: Wallet },
  { label: "Txn Hash", icon: ArrowsLeftRight },
  { label: "Block", icon: Cube },
  { label: "Token", icon: Coins },
  { label: "Domain Name", icon: Globe },
];

type FilterLabel = (typeof FILTERS)[number]["label"];

const RECENT_SEARCHES_KEY = "mst_explorer_recent_searches";

const EXAMPLE_SEARCHES = [
  { label: "WMSTC", kind: "Token", value: "WMSTC" },
  {
    label: "0x0000...1000",
    kind: "Address",
    value: "0x0000000000000000000000000000000000001000",
  },
  { label: "#23531591", kind: "Block", value: "23531591" },
];

const TYPEWRITER_EXAMPLES = [
  "Search by Address (0x...)",
  "Search by Txn Hash (0x...)",
  "Search by Block (#23531591)",
  "Search by Token or Domain (WMSTC)",
];

interface QuickSearchItem {
  type: string;
  name?: string | null;
  symbol?: string | null;
  address?: string;
  address_hash?: string;
  tx_hash?: string;
  block_number?: number;
}

type DetectedType = "Address" | "Txn Hash" | "Block" | "Token / Domain" | null;
type SubmitState = "idle" | "loading" | "success" | "error";

function detectQueryType(raw: string): DetectedType {
  const q = raw.trim();
  if (!q) return null;
  if (/^0x[a-fA-F0-9]{40}$/.test(q)) return "Address";
  if (/^0x[a-fA-F0-9]{64}$/.test(q)) return "Txn Hash";
  if (/^\d+$/.test(q)) return "Block";
  if (q.length >= 2) return "Token / Domain";
  return null;
}

function SearchResultIcon({
  type,
  isHighlighted = false,
}: {
  type: string;
  isHighlighted?: boolean;
}) {
  const t = type.toLowerCase();
  const Icon = t.includes("recent")
    ? ClockCounterClockwise
    : t.includes("token")
    ? Coins
    : t.includes("block")
    ? Cube
    : t.includes("tx") || t.includes("transaction")
    ? ArrowsLeftRight
    : t.includes("contract")
    ? FileCode
    : Wallet;

  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--bg-tag)] transition-colors duration-150 ${
        isHighlighted
          ? "text-[var(--text-primary)]"
          : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
      }`}
    >
      <Icon size={18} weight="regular" aria-hidden="true" />
    </span>
  );
}

export function HeaderSearch() {
  const router = useRouter();
  const { network } = useNetwork();
  const shouldReduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [filter, setFilter] = useState<FilterLabel>("All Filters");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterActiveIdx, setFilterActiveIdx] = useState<number>(0);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const suppressNextFilterClickRef = useRef(false);
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const [suggestions, setSuggestions] = useState<QuickSearchItem[]>([]);
  const [searchStatus, setSearchStatus] = useState<"idle" | "loading" | "error">("idle");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [typewriterText, setTypewriterText] = useState("");

  // Cursor-following teal border glow (zero re-render motion values)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const borderGlow = useMotionTemplate`radial-gradient(150px circle at ${mouseX}px ${mouseY}px, var(--accent-link), transparent 72%)`;

  const detectedType = useMemo(() => detectQueryType(query), [query]);

  const loadRecentSearches = () => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRecentSearches(
            parsed.filter((s): s is string => typeof s === "string").slice(0, 4)
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  };

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, 4);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // ignore storage errors
    }
  };

  // Typewriter placeholder when focused and empty
  useEffect(() => {
    if (!isFocused || query.length > 0 || shouldReduceMotion) {
      return;
    }

    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const phrase = TYPEWRITER_EXAMPLES[phraseIdx];
      if (!deleting) {
        charIdx += 1;
        setTypewriterText(phrase.slice(0, charIdx));
        if (charIdx >= phrase.length) {
          deleting = true;
          timer = setTimeout(tick, 1200);
          return;
        }
        timer = setTimeout(tick, 48);
      } else {
        charIdx -= 1;
        setTypewriterText(phrase.slice(0, Math.max(0, charIdx)));
        if (charIdx <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % TYPEWRITER_EXAMPLES.length;
          timer = setTimeout(tick, 220);
          return;
        }
        timer = setTimeout(tick, 24);
      }
    };

    timer = setTimeout(tick, 180);
    return () => clearTimeout(timer);
  }, [isFocused, query, shouldReduceMotion]);

  // "/" shortcut, Esc, and click outside
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        requestAnimationFrame(() => inputRef.current?.focus());
      } else if (e.key === "Escape") {
        setIsFocused(false);
        setFilterOpen(false);
        setActiveIndex(-1);
        inputRef.current?.blur();
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
        setFilterOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  // Debounced live autocomplete against real MSTScan Blockscout API
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;

    const timer = setTimeout(async () => {
      setSearchStatus("loading");
      try {
        const res = await fetch(
          `${getApiBaseUrl(network)}/search?q=${encodeURIComponent(q)}`,
          { signal: AbortSignal.timeout(4500) }
        );
        if (!res.ok) {
          setSearchStatus("error");
          return;
        }
        const data = (await res.json()) as { items?: QuickSearchItem[] };
        setSuggestions((data.items ?? []).slice(0, 6));
        setSearchStatus("idle");
        setActiveIndex(-1);
      } catch {
        setSearchStatus("error");
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query, network]);

  // Build navigable items list for ArrowUp / ArrowDown
  const navigableItems = useMemo(() => {
    if (query.trim().length >= 2) {
      return suggestions.map((item) => {
        const addr = item.address_hash || item.address;
        const href = item.tx_hash
          ? `/tx/${item.tx_hash}`
          : item.block_number !== undefined
          ? `/block/${item.block_number}`
          : addr
          ? `/address/${addr}`
          : `/search?q=${encodeURIComponent(query)}`;
        const label =
          item.name ||
          item.tx_hash ||
          addr ||
          (item.block_number !== undefined ? `Block #${item.block_number}` : query);
        return { href, label, type: item.type, symbol: item.symbol };
      });
    }
    const recents = recentSearches.map((r) => ({
      kind: "recent" as const,
      value: r,
      label: r,
    }));
    const examples = EXAMPLE_SEARCHES.map((ex) => ({
      kind: "example" as const,
      value: ex.value,
      label: ex.label,
      badge: ex.kind,
    }));
    return [...recents, ...examples];
  }, [query, suggestions, recentSearches]);

  const resolveDirectRoute = (q: string, activeFilter = filter): string | null => {
    if (activeFilter === "Block" || (/^\d+$/.test(q) && activeFilter === "All Filters")) {
      return `/block/${encodeURIComponent(q)}`;
    }
    if (
      activeFilter === "Txn Hash" ||
      (/^0x[a-fA-F0-9]{64}$/.test(q) && activeFilter === "All Filters")
    ) {
      return `/tx/${encodeURIComponent(q)}`;
    }
    if (
      activeFilter === "Addresses" ||
      (/^0x[a-fA-F0-9]{40}$/.test(q) && activeFilter === "All Filters")
    ) {
      return `/address/${encodeURIComponent(q)}`;
    }
    return null;
  };

  const executeSearch = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) {
      setSubmitState("error");
      setSubmitError("Enter an address, transaction hash, block number, or token.");
      return;
    }

    // Check malformed 0x hex string
    if (q.startsWith("0x") && !/^0x[a-fA-F0-9]{40}$/.test(q) && !/^0x[a-fA-F0-9]{64}$/.test(q)) {
      setSubmitState("error");
      setSubmitError("Invalid hex format — expected 40-char address or 64-char txn hash.");
      return;
    }

    setSubmitState("loading");
    setSubmitError(null);

    const directRoute = resolveDirectRoute(q);
    if (directRoute) {
      saveRecentSearch(q);
      setSubmitState("success");
      setIsFocused(false);
      router.push(directRoute);
      return;
    }

    // Live API lookup for token / domain / general search (no artificial delay)
    try {
      const res = await fetch(
        `${getApiBaseUrl(network)}/search?q=${encodeURIComponent(q)}`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (!res.ok) throw new Error("Search failed");
      const data = (await res.json()) as { items?: QuickSearchItem[] };
      const items = data.items ?? [];
      if (items.length === 0) {
        setSubmitState("error");
        setSubmitError(`No results found for "${q}".`);
        return;
      }
      saveRecentSearch(q);
      setSubmitState("success");
      setIsFocused(false);
      router.push(`/search?q=${encodeURIComponent(q)}&filter=${encodeURIComponent(filter)}`);
    } catch {
      // If API is unreachable, still allow navigating to /search page
      saveRecentSearch(q);
      setSubmitState("success");
      setIsFocused(false);
      router.push(`/search?q=${encodeURIComponent(q)}&filter=${encodeURIComponent(filter)}`);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && activeIndex < navigableItems.length) {
      const chosen = navigableItems[activeIndex];
      if ("href" in chosen) {
        saveRecentSearch(chosen.label);
        setSubmitState("success");
        setIsFocused(false);
        router.push(chosen.href);
        return;
      } else {
        setQuery(chosen.value);
        void executeSearch(chosen.value);
        return;
      }
    }
    void executeSearch(query);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setIsFocused(false);
      setFilterOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
      return;
    }
    if (!isFocused || navigableItems.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % navigableItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? navigableItems.length - 1 : prev - 1));
    }
  };

  const showDropdown = isFocused;
  const isEmptyQuery = query.trim().length < 2;
  const placeholder =
    isFocused && query.length === 0 && !shouldReduceMotion && typewriterText
      ? typewriterText
      : "Address / Txn hash / Block / Token / Domain";

  return (
    <>
      {/* Page Dim + Blur Backdrop on Focus */}
      <AnimatePresence>
        {isFocused && (
          <motion.div
            key="search-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => {
              setIsFocused(false);
              setFilterOpen(false);
            }}
            className="fixed inset-0 z-30 bg-black/25 backdrop-blur-[4px]"
          />
        )}
      </AnimatePresence>

      {/* Expandable Search Container (grows ~20% on focus: 520px -> 624px) */}
      <motion.div
        ref={containerRef}
        animate={
          shouldReduceMotion
            ? undefined
            : { maxWidth: isFocused ? 624 : 520 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.15 }
            : { type: "spring", stiffness: 360, damping: 28, mass: 0.8 }
        }
        onMouseMove={(e) => {
          if (shouldReduceMotion) return;
          const rect = e.currentTarget.getBoundingClientRect();
          mouseX.set(e.clientX - rect.left);
          mouseY.set(e.clientY - rect.top);
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`z-40 flex-1 min-w-0 ${
          isFocused
            ? "max-md:fixed max-md:inset-0 max-md:z-[80] max-md:flex max-md:flex-col max-md:bg-[var(--bg-surface)] max-md:p-3 max-md:pt-[calc(12px+env(safe-area-inset-top))]"
            : "relative md:max-w-[520px]"
        }`}
      >
        <div className="flex items-center gap-2">
          {/* Cursor-following thin teal border glow (desktop only) */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: isHovered && !isFocused && !shouldReduceMotion ? 1 : 0 }}
            transition={{ duration: 0.15 }}
            style={{ background: borderGlow }}
            className="pointer-events-none absolute -inset-[1px] hidden rounded-full md:block"
          />

          {/* Shake container on error (300ms) */}
          <motion.form
            onSubmit={handleSubmit}
            animate={
              submitState === "error" && !shouldReduceMotion
                ? { x: [0, -7, 7, -5, 5, -2, 2, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.3 }}
            className={`relative flex h-11 md:h-10 w-full min-w-0 flex-1 items-center rounded-full border bg-[var(--bg-panel)] p-1 md:backdrop-blur-md transition-colors duration-150 ${
              submitState === "error"
                ? "border-[var(--status-failed)] ring-2 ring-[var(--status-failed)]/25"
                : isFocused
                ? "border-[var(--accent-link)] ring-2 ring-[var(--accent-link)]/35"
                : "border-[var(--control-border)] hover:border-[var(--control-border-hover)]"
            }`}
          >
          {/* Filter Dropdown */}
          <div className="relative hidden sm:block">
            <button
              ref={filterButtonRef}
              type="button"
              onClick={() => {
                if (suppressNextFilterClickRef.current) {
                  suppressNextFilterClickRef.current = false;
                  return;
                }
                setFilterOpen((o) => {
                  const next = !o;
                  if (next) {
                    const selectedIdx = FILTERS.findIndex((f) => f.label === filter);
                    setFilterActiveIdx(selectedIdx >= 0 ? selectedIdx : 0);
                  }
                  return next;
                });
              }}
              onKeyDown={(e) => {
                if (!filterOpen) {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const selectedIdx = FILTERS.findIndex((f) => f.label === filter);
                    setFilterActiveIdx(selectedIdx >= 0 ? selectedIdx : 0);
                    setFilterOpen(true);
                  }
                  return;
                }
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setFilterActiveIdx((i) => (i + 1) % FILTERS.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setFilterActiveIdx((i) => (i - 1 + FILTERS.length) % FILTERS.length);
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                  suppressNextFilterClickRef.current = true;
                  setTimeout(() => {
                    suppressNextFilterClickRef.current = false;
                  }, 0);
                  const chosen = FILTERS[filterActiveIdx];
                  if (chosen) setFilter(chosen.label);
                  setFilterOpen(false);
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setFilterOpen(false);
                }
              }}
              aria-expanded={filterOpen}
              aria-haspopup="listbox"
              className="flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {(() => {
                const SelectedIcon =
                  FILTERS.find((f) => f.label === filter)?.icon ?? SquaresFour;
                return (
                  <SelectedIcon
                    size={16}
                    weight="fill"
                    className="shrink-0 text-[var(--text-primary)]"
                    aria-hidden="true"
                  />
                );
              })()}
              <span className="whitespace-nowrap text-[var(--text-primary)]">
                {filter}
              </span>
              <motion.span
                animate={{ rotate: filterOpen ? 180 : 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.16 }}
                className="inline-flex items-center"
              >
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </motion.span>
            </button>

            <AnimatePresence>
              {filterOpen && (
                <motion.div
                  role="listbox"
                  aria-label="Search filter"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.96 }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, scale: 1 }
                  }
                  exit={{
                    opacity: 0,
                    transition: { duration: 0.1 },
                  }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  style={{ transformOrigin: "top left" }}
                  onMouseLeave={() => {
                    const selectedIdx = FILTERS.findIndex((f) => f.label === filter);
                    setFilterActiveIdx(selectedIdx >= 0 ? selectedIdx : 0);
                  }}
                  className="absolute left-0 top-11 z-50 w-52 rounded-[14px] border border-[var(--border-secondary-btn)] bg-[var(--bg-surface)] p-1.5 shadow-xl"
                >
                  {FILTERS.map((item, idx) => {
                    const Icon = item.icon;
                    const isSelected = filter === item.label;
                    const isHighlighted = filterActiveIdx === idx;

                    return (
                      <motion.button
                        key={item.label}
                        role="option"
                        aria-selected={isSelected}
                        type="button"
                        initial={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 4 }
                        }
                        animate={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 1, y: 0 }
                        }
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0.1 }
                            : { delay: idx * 0.025, duration: 0.14 }
                        }
                        onMouseEnter={() => setFilterActiveIdx(idx)}
                        onFocus={() => setFilterActiveIdx(idx)}
                        onClick={() => {
                          setFilter(item.label);
                          setFilterOpen(false);
                          filterButtonRef.current?.focus();
                        }}
                        className={`relative grid h-[40px] w-full grid-cols-[28px_1fr_auto] items-center rounded-[10px] px-2.5 text-left text-xs transition-colors duration-150 focus-visible:outline-none ${
                          isSelected
                            ? "font-semibold text-[var(--text-primary)]"
                            : isHighlighted
                            ? "font-medium text-[var(--text-primary)]"
                            : "font-medium text-[var(--text-secondary)]"
                        }`}
                      >
                        {isHighlighted && (
                          <motion.span
                            layoutId="search-filter-highlight"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 460, damping: 34 }
                            }
                            className="pointer-events-none absolute inset-0 rounded-[10px] bg-[var(--bg-hover)]"
                          />
                        )}

                        <motion.span
                          animate={{
                            x: isHighlighted && !shouldReduceMotion ? 2 : 0,
                          }}
                          transition={{ duration: 0.14 }}
                          className={`relative z-10 flex items-center justify-start transition-colors duration-150 ${
                            isSelected || isHighlighted
                              ? "text-[var(--text-primary)]"
                              : "text-[var(--text-secondary)]"
                          }`}
                        >
                          <Icon
                            size={18}
                            weight={isSelected ? "fill" : "regular"}
                            aria-hidden="true"
                          />
                        </motion.span>

                        <span className="relative z-10 truncate">
                          {item.label}
                        </span>

                        {isSelected && (
                          <Check
                            size={14}
                            strokeWidth={2.4}
                            className="relative z-10 text-[var(--text-primary)]"
                            aria-hidden="true"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mx-1 hidden h-4 w-px bg-[var(--border-subtle)] sm:block" />

          <Search className="ml-2 h-4 w-4 shrink-0 text-[var(--text-muted)] sm:hidden" />

          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => {
              loadRecentSearches();
              setIsFocused(true);
              setSubmitState("idle");
              setSubmitError(null);
            }}
            onKeyDown={handleInputKeyDown}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              setSubmitState("idle");
              setSubmitError(null);
              if (val.trim().length < 2) {
                setSuggestions([]);
                setSearchStatus("idle");
              }
              setIsFocused(true);
            }}
            placeholder={placeholder}
            aria-label="Search by Address, Txn hash, Block, Token, or Domain"
            className="h-full min-w-0 flex-1 bg-transparent px-1.5 sm:px-2.5 text-base md:text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />

          {/* Auto-detected entity tag with flip-in animation */}
          <AnimatePresence mode="wait">
            {detectedType && (
              <motion.span
                key={detectedType}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotateX: -75, y: -3 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, rotateX: 0, y: 0 }
                }
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotateX: 75, y: 3 }
                }
                transition={{ duration: 0.16 }}
                className="mr-1.5 hidden sm:inline-flex shrink-0 items-center rounded-full bg-[var(--bg-tag)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-link)]"
              >
                {detectedType}
              </motion.span>
            )}
          </AnimatePresence>

          {!query ? (
            <kbd
              aria-hidden="true"
              className="mr-2 hidden sm:inline-flex h-5 items-center rounded-md border border-[var(--border-secondary-btn)] bg-[var(--bg-hover)] px-1.5 font-mono text-[10px] font-medium text-[var(--text-secondary)]"
            >
              /
            </kbd>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSuggestions([]);
                setSearchStatus("idle");
                setSubmitState("idle");
                setSubmitError(null);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="mr-1 rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Submit Button -> 3-Cube Chain Loader -> Tick on Success -> Broken Chain on Error */}
          <motion.button
            type="submit"
            layoutId="search-submit-pill"
            aria-label="Search"
            className="flex h-8 min-w-[32px] px-2 shrink-0 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            {submitState === "loading" ? (
              <span className="flex items-center gap-0.5" aria-label="Searching">
                {[0, 1, 2].map((cube) => (
                  <motion.span
                    key={cube}
                    animate={
                      shouldReduceMotion
                        ? { opacity: [0.4, 1, 0.4] }
                        : {
                            x: cube === 0 ? [3, 0, 3] : cube === 2 ? [-3, 0, -3] : 0,
                            scale: [0.85, 1, 0.85],
                          }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: 0.65,
                      delay: cube * 0.1,
                    }}
                    className="h-1.5 w-1.5 rounded-[2px] bg-[var(--btn-primary-text)]"
                  />
                ))}
              </span>
            ) : submitState === "success" ? (
              <motion.span
                initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 22 }}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </motion.span>
            ) : submitState === "error" ? (
              <span className="flex items-center gap-1.5" aria-label="Search error">
                <motion.span
                  initial={{ x: 0 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { x: -2, rotate: -18 }}
                  className="h-1.5 w-1.5 rounded-[2px] bg-[#DC2626]"
                />
                <motion.span
                  initial={{ x: 0 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { x: 2, rotate: 18 }}
                  className="h-1.5 w-1.5 rounded-[2px] bg-[#DC2626]"
                />
              </span>
            ) : (
              <Search className="h-3.5 w-3.5" strokeWidth={2.2} />
            )}
          </motion.button>
        </motion.form>

        {isFocused && (
          <button
            type="button"
            onClick={() => {
              setIsFocused(false);
              setFilterOpen(false);
              setActiveIndex(-1);
              inputRef.current?.blur();
            }}
            className="min-h-[44px] shrink-0 px-2 text-sm font-medium text-[var(--accent-link)] md:hidden"
          >
            Cancel
          </button>
        )}
        </div>

        {/* Animated Dropdown: Full-screen on mobile (< 768px), floating card on >= 768px */}
        <AnimatePresence>
          {showDropdown && (
            <motion.div
              key="search-dropdown"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="mt-3 flex-1 overflow-y-auto rounded-[16px] bg-[var(--bg-surface)] md:absolute md:left-0 md:right-0 md:top-[46px] md:z-50 md:mt-0 md:flex-none md:overflow-visible md:border md:border-[var(--border-secondary-btn)] md:p-2 md:shadow-xl"
            >
              {submitState === "error" && submitError && (
                <div className="mb-2 rounded-[10px] border border-[var(--status-failed)]/25 bg-[var(--status-failed)]/10 px-3 py-2 text-xs font-medium text-[var(--status-failed)]">
                  {submitError}
                </div>
              )}

              {isEmptyQuery ? (
                <div className="space-y-2">
                  {recentSearches.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-2.5 pb-1 pt-0.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Recent Searches
                        </span>
                        <button
                          type="button"
                          onClick={clearRecentSearches}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-link)] hover:underline"
                        >
                          <Trash2 className="h-3 w-3" />
                          Clear
                        </button>
                      </div>
                      <div className="space-y-0.5">
                        {recentSearches.map((item, idx) => {
                          const isHighlighted = activeIndex === idx;
                          return (
                            <motion.button
                              key={item}
                              type="button"
                              initial={
                                shouldReduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: 8, scale: 0.97 }
                              }
                              animate={
                                shouldReduceMotion
                                  ? { opacity: 1 }
                                  : { opacity: 1, y: 0, scale: 1 }
                              }
                              transition={
                                shouldReduceMotion
                                  ? { duration: 0.12 }
                                  : {
                                      delay: idx * 0.04,
                                      type: "spring",
                                      stiffness: 420,
                                      damping: 24,
                                    }
                              }
                              onClick={() => {
                                setQuery(item);
                                void executeSearch(item);
                              }}
                              className={`group flex w-full items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-left text-xs text-[var(--text-primary)] transition-colors duration-150 ${
                                isHighlighted
                                  ? "bg-[var(--bg-hover)]"
                                  : "hover:bg-[var(--bg-hover)]"
                              }`}
                            >
                              <SearchResultIcon
                                type="recent"
                                isHighlighted={isHighlighted}
                              />
                              <span className="truncate font-mono">{item}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="px-2.5 pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Example Searches
                    </p>
                    <div className="space-y-0.5">
                      {EXAMPLE_SEARCHES.map((ex, exIdx) => {
                        const globalIdx = recentSearches.length + exIdx;
                        const isHighlighted = activeIndex === globalIdx;
                        return (
                          <motion.button
                            key={ex.value}
                            type="button"
                            initial={
                              shouldReduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: 8, scale: 0.97 }
                            }
                            animate={
                              shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 1, y: 0, scale: 1 }
                            }
                            transition={
                              shouldReduceMotion
                                ? { duration: 0.12 }
                                : {
                                    delay: globalIdx * 0.04,
                                    type: "spring",
                                    stiffness: 420,
                                    damping: 24,
                                  }
                            }
                            onClick={() => {
                              setQuery(ex.value);
                              void executeSearch(ex.value);
                            }}
                            className={`group flex w-full items-center justify-between gap-2.5 rounded-[10px] px-2 py-1.5 text-left text-xs text-[var(--text-primary)] transition-colors duration-150 ${
                              isHighlighted
                                ? "bg-[var(--bg-hover)]"
                                : "hover:bg-[var(--bg-hover)]"
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <SearchResultIcon
                                type={ex.kind}
                                isHighlighted={isHighlighted}
                              />
                              <span className="truncate font-mono">{ex.label}</span>
                            </span>
                            <span className="shrink-0 rounded-full bg-[var(--bg-tag)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                              {ex.kind}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {searchStatus === "loading" && (
                    <p className="px-3 py-2.5 text-xs text-[var(--text-secondary)]">
                      Searching MST Chain…
                    </p>
                  )}
                  {searchStatus === "error" && (
                    <p className="px-3 py-2.5 text-xs text-[var(--accent-link)]">
                      Live suggestions unavailable. Press Enter to search directly.
                    </p>
                  )}
                  {searchStatus === "idle" && suggestions.length === 0 && (
                    <p className="px-3 py-2.5 text-xs text-[var(--text-secondary)]">
                      No quick matches. Press Enter to search full explorer.
                    </p>
                  )}
                  {suggestions.length > 0 && (
                    <div className="space-y-0.5">
                      {suggestions.map((item, idx) => {
                        const addr = item.address_hash || item.address;
                        const href = item.tx_hash
                          ? `/tx/${item.tx_hash}`
                          : item.block_number !== undefined
                          ? `/block/${item.block_number}`
                          : addr
                          ? `/address/${addr}`
                          : `/search?q=${encodeURIComponent(query)}`;
                        const label =
                          item.name ||
                          item.tx_hash ||
                          addr ||
                          (item.block_number !== undefined
                            ? `Block #${item.block_number}`
                            : query);
                        const isHighlighted = activeIndex === idx;

                        return (
                          <motion.div
                            key={`${item.type}-${idx}`}
                            initial={
                              shouldReduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: 8, scale: 0.97 }
                            }
                            animate={
                              shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 1, y: 0, scale: 1 }
                            }
                            transition={
                              shouldReduceMotion
                                ? { duration: 0.12 }
                                : {
                                    delay: idx * 0.04,
                                    type: "spring",
                                    stiffness: 420,
                                    damping: 24,
                                  }
                            }
                          >
                            <Link
                              href={href}
                              onClick={() => {
                                saveRecentSearch(label);
                                setIsFocused(false);
                              }}
                              className={`group flex items-center justify-between gap-3 rounded-[10px] px-2 py-1.5 text-xs transition-colors duration-150 ${
                                isHighlighted
                                  ? "bg-[var(--bg-hover)]"
                                  : "hover:bg-[var(--bg-hover)]"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <SearchResultIcon
                                  type={item.type}
                                  isHighlighted={isHighlighted}
                                />
                                <span className="truncate font-mono text-[var(--text-primary)]">
                                  {label}
                                  {item.symbol && (
                                    <span className="ml-1.5 font-sans text-[var(--text-secondary)]">
                                      ({item.symbol})
                                    </span>
                                  )}
                                </span>
                              </span>
                              <span className="shrink-0 rounded-full bg-[var(--bg-tag)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                                {item.type}
                              </span>
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
