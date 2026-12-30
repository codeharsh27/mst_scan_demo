"use client";

import { useNetwork } from "@/components/providers/NetworkProvider";

export function HeroBanner() {
  const { network } = useNetwork();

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

  // Mainnet = Tech theme: tech-hero-light.jpg (light) / tech-hero-dark.jpg (dark)
  // object-cover + object-center, no dark overlay, grayscale, or brightness filter
  return (
    <div
      aria-hidden="true"
      className="h-[140px] md:h-[240px] w-full overflow-hidden rounded-[18px]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/tech-hero-light.jpg"
        alt=""
        className="block h-full w-full object-cover object-center dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/tech-hero-dark.jpg"
        alt=""
        className="hidden h-full w-full object-cover object-center dark:block"
      />
    </div>
  );
}
