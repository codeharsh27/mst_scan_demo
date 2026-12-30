"use client";

import { useNetwork } from "@/components/providers/NetworkProvider";

export function HeroBanner() {
  const { network, techAssets } = useNetwork();

  if (network === "testnet") {
    return (
      <div
        aria-hidden="true"
        className="h-[140px] md:h-[240px] w-full rounded-[18px] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/coral-bg.jpg')",
          filter: "var(--hero-filter)",
        }}
      />
    );
  }

  // Mainnet = Tech theme (uses /tech-hero.jpg if present, otherwise neutral tech surface)
  if (techAssets.hasHero) {
    return (
      <div
        aria-hidden="true"
        className="h-[140px] md:h-[240px] w-full rounded-[18px] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/tech-hero.jpg')",
          filter: "var(--hero-filter)",
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="h-[140px] md:h-[240px] w-full rounded-[18px] border border-[var(--border-panel)] bg-[linear-gradient(135deg,rgba(37,99,235,0.10)_0%,rgba(148,163,184,0.12)_55%,rgba(37,99,235,0.06)_100%)] dark:bg-[linear-gradient(135deg,rgba(96,165,250,0.14)_0%,rgba(30,41,59,0.45)_55%,rgba(96,165,250,0.08)_100%)]"
    />
  );
}
