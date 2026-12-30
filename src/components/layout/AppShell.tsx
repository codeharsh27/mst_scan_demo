"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import { TopBar } from "@/components/layout/TopBar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { useNetwork } from "@/components/providers/NetworkProvider";
import { TableSkeleton } from "@/components/ui/States";
import { Panel } from "@/components/ui/Panel";

interface AppShellProps {
  children: ReactNode;
}

function NetworkLoadingSkeleton() {
  return (
    <div className="w-full flex-1 space-y-4 px-3 py-6 md:px-6">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-[18px] border border-[var(--border-panel)] bg-[var(--bg-panel)]"
          />
        ))}
      </div>
      <Panel className="overflow-hidden">
        <TableSkeleton rows={6} />
      </Panel>
    </div>
  );
}

function ContentTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isSwitching } = useNetwork();

  return (
    <div className="relative flex flex-1 flex-col min-w-0">
      {/* Thin progress bar on route transition */}
      <motion.div
        key={`progress-${pathname}`}
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{
          scaleX: { duration: 0.22, ease: "easeOut" },
          opacity: { delay: 0.18, duration: 0.15 },
        }}
        style={{ transformOrigin: "left" }}
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] bg-[var(--network-accent)]"
      />

      {isSwitching ? (
        <NetworkLoadingSkeleton />
      ) : (
        <motion.div
          key={pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="flex flex-1 flex-col min-w-0"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}

export function AppShell({ children }: AppShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="coral-backdrop flex min-h-screen w-full flex-col justify-between">
        {/* Padded Glass Container Wrapper */}
        <div
          className="flex w-full flex-1 flex-col"
          style={{
            padding: "var(--frame-gap)",
          }}
        >
          {/* Main Container: full width (no sidebar), full-bleed < 768px, glass frame >= 768px */}
          <div
            className="flex w-full flex-1 flex-col overflow-clip rounded-none border-0 bg-[var(--bg-glass-shell)] shadow-none transition-colors duration-150 md:rounded-[28px] md:border md:border-[var(--border-glass-shell)] md:shadow-[var(--shadow-shell)]"
            style={{
              backdropFilter: "blur(var(--shell-blur)) saturate(var(--shell-saturate))",
              WebkitBackdropFilter:
                "blur(var(--shell-blur)) saturate(var(--shell-saturate))",
            }}
          >
            <Suspense fallback={<div className="h-16 lg:h-[104px]" />}>
              <TopBar />
            </Suspense>
            <Suspense fallback={<div className="flex-1" />}>
              <ContentTransition>{children}</ContentTransition>
            </Suspense>
          </div>
        </div>

        {/* Full-Width Etherscan-Style Footer outside glass container */}
        <Footer />
      </div>

      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </MotionConfig>
  );
}
