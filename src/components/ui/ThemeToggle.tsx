"use client";

import { useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "@phosphor-icons/react";
import { Tooltip } from "@/components/ui/Tooltip";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  const handleToggle = () => {
    const nextTheme = isDark ? "light" : "dark";

    if (
      !shouldReduceMotion &&
      typeof document.startViewTransition === "function" &&
      btnRef.current
    ) {
      const rect = btnRef.current.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      document.documentElement.classList.add("theme-transitioning");
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          setTheme(nextTheme);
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
      });
      return;
    }

    // Fallback for browsers without View Transitions or reduced motion (200ms cross-fade)
    setTheme(nextTheme);
  };

  return (
    <Tooltip content={label}>
      <motion.button
        ref={btnRef}
        type="button"
        onClick={handleToggle}
        aria-label={label}
        whileHover={
          shouldReduceMotion
            ? { opacity: 0.9 }
            : { y: -1, boxShadow: "0 4px 12px rgba(20,20,20,0.10)" }
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.15 }}
        className="inline-flex h-11 w-11 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-full border border-[var(--control-border)] bg-[var(--bg-secondary-btn)] text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--control-border-hover)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="sun"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotate: -90, scale: 0.65 }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, rotate: 0, scale: 1 }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotate: 90, scale: 0.65 }
              }
              transition={{ duration: 0.2 }}
              className="inline-flex items-center justify-center"
            >
              <Sun size={18} weight="regular" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotate: 90, scale: 0.65 }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, rotate: 0, scale: 1 }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotate: -90, scale: 0.65 }
              }
              transition={{ duration: 0.2 }}
              className="inline-flex items-center justify-center"
            >
              <Moon size={18} weight="regular" aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </Tooltip>
  );
}
