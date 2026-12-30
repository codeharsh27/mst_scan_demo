"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowUp, Check, ChevronDown, Wallet } from "lucide-react";

interface FooterLink {
  label: string;
  href: string;
}

interface FooterSection {
  id: string;
  title: string;
  links: FooterLink[];
}

const FOOTER_SECTIONS: FooterSection[] = [
  {
    id: "company",
    title: "Company",
    links: [
      { label: "About Us", href: "/stats" },
      { label: "Brand Assets", href: "/api-docs" },
      { label: "Contact Us", href: "/settings" },
      { label: "Careers", href: "/settings" },
      { label: "Terms & Privacy", href: "/settings" },
      { label: "Bug Bounty", href: "/verify-contract" },
      { label: "Trust Center", href: "/verified-contracts" },
    ],
  },
  {
    id: "community",
    title: "Community",
    links: [
      { label: "API Documentation", href: "/api-docs" },
      { label: "Analytics & Charts", href: "/stats" },
      { label: "Network Status", href: "/blocks" },
      { label: "Gas Tracker", href: "/gas-tracker" },
      { label: "What is a Block Explorer?", href: "/txs" },
    ],
  },
  {
    id: "products",
    title: "Products & Services",
    links: [
      { label: "MSTscan API", href: "/api-docs" },
      { label: "Verify Contract", href: "/verify-contract" },
      { label: "Verified Contracts", href: "/verified-contracts" },
      { label: "Token Tracker", href: "/tokens" },
      { label: "Top Accounts", href: "/accounts" },
      { label: "Explorer Settings", href: "/settings" },
    ],
  },
];

function SocialIconX() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function SocialIconMedium() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
    </svg>
  );
}

function SocialIconFacebook() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.88h2.77l-.44 2.91h-2.33V22c4.78-.76 8.43-4.92 8.43-9.94z" />
    </svg>
  );
}

function SocialIconReddit() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.8 11.33c.02.16.03.33.03.5 0 2.54-2.61 4.6-5.83 4.6s-5.83-2.06-5.83-4.6c0-.17.01-.34.04-.5A1.45 1.45 0 015.5 12c0-.8.65-1.45 1.45-1.45.39 0 .74.15 1 .4 1-.7 2.36-1.15 3.86-1.2l.73-3.43a.36.36 0 01.43-.28l2.42.51a1.02 1.02 0 11-.14.7l-2.1-.45-.65 3.04c1.46.06 2.8.51 3.78 1.2.26-.25.61-.4 1-.4.8 0 1.45.65 1.45 1.45 0 .58-.34 1.08-.83 1.33zM9.67 13a1.05 1.05 0 100 2.1 1.05 1.05 0 000-2.1zm4.66 0a1.05 1.05 0 100 2.1 1.05 1.05 0 000-2.1zm-4.41 3.43c-.13-.13-.13-.35 0-.48.13-.13.35-.13.48 0 .58.58 1.48.87 2.6.87s2.02-.29 2.6-.87c.13-.13.35-.13.48 0 .13.13.13.35 0 .48-.73.73-1.8 1.09-3.08 1.09s-2.35-.36-3.08-1.09z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "X (Twitter)", href: "https://x.com", icon: SocialIconX },
  { label: "Medium", href: "https://medium.com", icon: SocialIconMedium },
  { label: "Facebook", href: "https://facebook.com", icon: SocialIconFacebook },
  { label: "Reddit", href: "https://reddit.com", icon: SocialIconReddit },
];

export function Footer() {
  const [addedChain, setAddedChain] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddMstNetwork = async () => {
    const eth = (
      window as unknown as {
        ethereum?: {
          request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
        };
      }
    ).ethereum;
    if (eth) {
      try {
        await eth.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0x1226",
              chainName: "MST Mainnet",
              nativeCurrency: { name: "MSTC", symbol: "MSTC", decimals: 18 },
              rpcUrls: ["https://rpc.mstblockchain.com"],
              blockExplorerUrls: ["https://mstscan.com"],
            },
          ],
        });
        setAddedChain(true);
        setTimeout(() => setAddedChain(false), 2500);
        return;
      } catch {
        // ignore user rejection
      }
    }
    setAddedChain(true);
    setTimeout(() => setAddedChain(false), 2500);
  };

  return (
    <footer className="w-full border-t border-[var(--border-subtle)] bg-[#FFFFFF] dark:bg-[#1C1917] transition-colors duration-150">
      <div className="w-full px-3 pt-5 pb-[calc(64px+16px+env(safe-area-inset-bottom))] md:px-8 md:pt-6 md:pb-6">
        {/* ROW 1: Social icons + Back to top */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="inline-flex h-11 w-11 md:h-8 md:w-8 items-center justify-center rounded-full border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--control-border-hover)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <Icon />
                </a>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex min-h-[44px] md:min-h-0 md:h-8 items-center gap-1.5 rounded-full border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--control-border-hover)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>

        {/* ROW 2: 4 columns on desktop, 2 on tablet, collapsible sections on mobile */}
        <div className="grid grid-cols-1 gap-6 py-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="MST Explorer Logo"
                width={22}
                height={22}
                className="h-[22px] w-[22px] shrink-0 object-contain"
              />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Powered by Masterstoke
              </span>
            </div>

            <p className="max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
              MSTscan is a Block Explorer and Analytics Platform for MST Blockchain, a
              decentralized smart contracts platform.
            </p>

            <button
              type="button"
              onClick={handleAddMstNetwork}
              className="inline-flex min-h-[44px] md:min-h-0 md:h-8 items-center gap-1.5 rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--bg-secondary-btn)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--control-border-hover)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {addedChain ? (
                <Check className="h-3.5 w-3.5 text-[var(--status-success)]" />
              ) : (
                <Wallet className="h-3.5 w-3.5 text-[var(--accent-link)]" />
              )}
              <span>{addedChain ? "Added MST Mainnet" : "Add MST Mainnet"}</span>
            </button>
          </div>

          {/* Columns 2-4: Company, Community, Products & Services */}
          <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] md:contents">
            {FOOTER_SECTIONS.map((section) => {
              const isOpen = Boolean(openSections[section.id]);

              return (
                <div key={section.id} className="py-2.5 md:py-0">
                  {/* Mobile Collapsible Header (< 768px) */}
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={isOpen}
                    className="flex min-h-[44px] w-full items-center justify-between text-left text-xs font-semibold text-[var(--text-primary)] md:hidden"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[var(--text-secondary)] transition-transform duration-150 ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Tablet / Desktop Static Header (>= 768px) */}
                  <h3 className="hidden text-xs font-semibold text-[var(--text-primary)] md:block">
                    {section.title}
                  </h3>

                  <ul
                    className={`mt-1.5 space-y-2 pb-1 md:mt-3 md:block md:pb-0 ${
                      isOpen ? "block" : "hidden"
                    }`}
                  >
                    {section.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="inline-block text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-link)] hover:underline"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* ROW 3: Copyright & Chain ID */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
          <span>Masterstoke © 2026</span>
          <span>Chain ID 4646 · MSTC</span>
        </div>
      </div>
    </footer>
  );
}
