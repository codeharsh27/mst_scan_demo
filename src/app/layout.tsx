import fs from "node:fs";
import path from "node:path";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { NetworkProvider } from "@/components/providers/NetworkProvider";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "MST Explorer | MST Blockchain Explorer & Analytics",
  description:
    "MSTscan is a Block Explorer and Analytics Platform for MST Blockchain, a decentralized smart contracts platform.",
};

const NETWORK_INIT_SCRIPT = `(function(){try{var n=localStorage.getItem('mst_network');if(n!=='mainnet'&&n!=='testnet'){var m=document.cookie.match(/(?:^|; )mst_network=([^;]+)/);n=m?m[1]:'mainnet';}document.documentElement.setAttribute('data-network',n==='testnet'?'testnet':'mainnet');}catch(e){}})();`;

function getTechAssetsAvailability() {
  const pub = path.join(process.cwd(), "public");
  return {
    hasLightBg: fs.existsSync(path.join(pub, "tech-light.jpg")),
    hasDarkBg: fs.existsSync(path.join(pub, "tech-dark.jpg")),
    hasHero: fs.existsSync(path.join(pub, "tech-hero.jpg")),
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const techAssets = getTechAssetsAvailability();

  return (
    <html
      lang="en"
      data-network="mainnet"
      data-has-tech-light-bg={techAssets.hasLightBg ? "true" : undefined}
      data-has-tech-dark-bg={techAssets.hasDarkBg ? "true" : undefined}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: NETWORK_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full w-full flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)] selection:bg-[var(--accent-link)]/20 selection:text-[var(--text-primary)]">
        <ThemeProvider>
          <NetworkProvider techAssets={techAssets}>
            <AppShell>{children}</AppShell>
          </NetworkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
