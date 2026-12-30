"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import {
  NETWORK_COOKIE_NAME,
  NETWORK_STORAGE_KEY,
  parseNetwork,
  type NetworkId,
  type TechAssetsAvailability,
} from "@/lib/network";

interface NetworkContextValue {
  network: NetworkId;
  isSwitching: boolean;
  techAssets: TechAssetsAvailability;
  switchNetwork: (next: NetworkId, originEl?: HTMLElement | null) => void;
}

const NetworkContext = createContext<NetworkContextValue>({
  network: "mainnet",
  isSwitching: false,
  techAssets: { hasLightBg: false, hasDarkBg: false, hasHero: false },
  switchNetwork: () => {},
});

function readStoredNetwork(): NetworkId {
  try {
    const ls = localStorage.getItem(NETWORK_STORAGE_KEY);
    if (ls === "mainnet" || ls === "testnet") return ls;
    const match = document.cookie.match(/(?:^|; )mst_network=([^;]+)/);
    return parseNetwork(match?.[1]);
  } catch {
    return "mainnet";
  }
}

function persistNetwork(next: NetworkId) {
  document.documentElement.setAttribute("data-network", next);
  try {
    localStorage.setItem(NETWORK_STORAGE_KEY, next);
    document.cookie = `${NETWORK_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // ignore storage errors
  }
}

export function NetworkProvider({
  children,
  techAssets,
}: {
  children: ReactNode;
  techAssets: TechAssetsAvailability;
}) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [isPending, startTransition] = useTransition();
  const [network, setNetwork] = useState<NetworkId>("mainnet");

  // Sync initial client state from DOM attribute / storage without flash
  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-network");
    const initial =
      attr === "testnet" || attr === "mainnet" ? attr : readStoredNetwork();
    persistNetwork(initial);
    queueMicrotask(() => setNetwork(initial));
  }, []);

  // Preload the opposite network's images
  useEffect(() => {
    const toPreload: string[] = [];
    if (network === "mainnet") {
      toPreload.push("/coral-bg.jpg");
    } else {
      if (techAssets.hasLightBg) toPreload.push("/tech-light.jpg");
      if (techAssets.hasDarkBg) toPreload.push("/tech-dark.jpg");
      toPreload.push("/tech-hero-light.jpg", "/tech-hero-dark.jpg");
    }
    toPreload.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [network, techAssets]);

  const switchNetwork = useCallback(
    (next: NetworkId, originEl?: HTMLElement | null) => {
      if (next === network) return;

      const applyStateAndRefresh = () => {
        persistNetwork(next);
        setNetwork(next);
        startTransition(() => {
          router.refresh();
        });
      };

      if (
        !shouldReduceMotion &&
        typeof document.startViewTransition === "function" &&
        originEl
      ) {
        const rect = originEl.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        document.documentElement.classList.add("theme-transitioning");
        const transition = document.startViewTransition(() => {
          flushSync(() => {
            persistNetwork(next);
            setNetwork(next);
          });
        });

        void transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 500,
              easing: "ease-in-out",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        });

        void transition.finished.finally(() => {
          document.documentElement.classList.remove("theme-transitioning");
          startTransition(() => {
            router.refresh();
          });
        });
        return;
      }

      applyStateAndRefresh();
    },
    [network, router, shouldReduceMotion]
  );

  return (
    <NetworkContext.Provider
      value={{
        network,
        isSwitching: isPending,
        techAssets,
        switchNetwork,
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  return useContext(NetworkContext);
}
