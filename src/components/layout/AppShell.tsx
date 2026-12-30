"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import { SideNav } from "@/components/layout/SideNav";
import { TopBar } from "@/components/layout/TopBar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

interface AppShellProps {
  children: ReactNode;
}

function ContentTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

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
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] bg-[var(--accent-link)]"
      />

      {/* Content fade-in (150ms) */}
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className="flex flex-1 flex-col min-w-0"
      >
        {children}
      </motion.div>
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
          {/* Main Container: full-bleed on < 768px, glass frame on >= 768px */}
          <div
            className="flex w-full flex-1 items-stretch overflow-clip rounded-none border-0 bg-[var(--bg-glass-shell)] shadow-none transition-colors duration-150 md:rounded-[28px] md:border md:border-[var(--border-glass-shell)] md:shadow-[var(--shadow-shell)]"
            style={{
              backdropFilter: "blur(var(--shell-blur)) saturate(var(--shell-saturate))",
              WebkitBackdropFilter:
                "blur(var(--shell-blur)) saturate(var(--shell-saturate))",
            }}
          >
            <Suspense
              fallback={
                <div className="hidden md:block w-[72px] min-[1200px]:w-[240px] shrink-0 self-stretch border-r border-[var(--border-sidebar)] bg-[var(--bg-sidebar)]" />
              }
            >
              <SideNav />
            </Suspense>
            <div className="flex min-w-0 flex-1 flex-col">
              <TopBar />
              <Suspense fallback={<div className="flex-1" />}>
                <ContentTransition>{children}</ContentTransition>
              </Suspense>
            </div>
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
