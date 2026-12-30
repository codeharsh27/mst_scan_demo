"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { DailyTxPoint } from "@/lib/api/blockscout";
import { formatNumber } from "@/lib/utils/format";

interface DailyTxChartProps {
  data: DailyTxPoint[];
}

type RangeTab = "1W" | "1M";

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatAxisCount(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return String(Math.round(val));
}

export function DailyTxChart({ data }: DailyTxChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [range, setRange] = useState<RangeTab>("1M");

  const availableTabs = useMemo<RangeTab[]>(() => {
    const tabs: RangeTab[] = ["1W"];
    if (data.length > 7) tabs.push("1M");
    return tabs;
  }, [data.length]);

  const effectiveRange: RangeTab = availableTabs.includes(range)
    ? range
    : availableTabs[availableTabs.length - 1];

  const slicedData = useMemo(() => {
    if (data.length === 0) return [];
    if (effectiveRange === "1W") return data.slice(-7);
    return data.slice(-30);
  }, [data, effectiveRange]);

  const { linePath, points, yTicks, firstDate, lastDate } = useMemo(() => {
    if (slicedData.length === 0) {
      return { linePath: "", points: [], yTicks: [], firstDate: "", lastDate: "" };
    }

    const items =
      slicedData.length > 1 ? slicedData : [slicedData[0], slicedData[0]];

    const width = 480;
    const height = 84;
    const padY = 8;
    const values = items.map((d) => d.transactions_count);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const valRange = max - min || 1;

    const pts = items.map((d, i) => {
      const x = (i / (items.length - 1)) * width;
      const y =
        height - padY - ((d.transactions_count - min) / valRange) * (height - padY * 2);
      return { x, y, ...d };
    });

    const path = pts
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(" ");

    const ticks = [
      { label: formatAxisCount(max), y: padY },
      { label: formatAxisCount((max + min) / 2), y: height / 2 },
      { label: formatAxisCount(min), y: height - padY },
    ];

    return {
      linePath: path,
      points: pts,
      yTicks: ticks,
      firstDate: formatShortDate(items[0].date),
      lastDate: formatShortDate(items[items.length - 1].date),
    };
  }, [slicedData]);

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Link
          href="/stats"
          className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-link)] transition-colors duration-150"
        >
          Daily transactions
        </Link>

        {availableTabs.length > 1 && (
          <div className="inline-flex items-center gap-1">
            {availableTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRange(tab)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 ${
                  effectiveRange === tab
                    ? "bg-[var(--chart-pill-bg)] text-[var(--chart-pill-text)]"
                    : "bg-[var(--bg-tag)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
      </div>

      {slicedData.length === 0 ? (
        <div className="flex h-[84px] items-center justify-center text-xs text-[var(--text-secondary)]">
          Daily transaction data unavailable
        </div>
      ) : (
        <>
          <div className="relative flex h-[84px] w-full gap-2.5 select-none">
            {/* Y-Axis Values */}
            <div className="flex flex-col justify-between py-0.5 text-right text-[10px] font-medium text-[var(--text-muted)] tabular-nums">
              {yTicks.map((t, idx) => (
                <span key={idx}>{t.label}</span>
              ))}
            </div>

            <div className="relative flex-1 min-w-0">
              {activePoint && (
                <div className="pointer-events-none absolute left-2 top-0 z-20 rounded-full border border-[var(--border-secondary-btn)] bg-[var(--tooltip-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--tooltip-text)] tabular-nums shadow-sm">
                  {formatShortDate(activePoint.date)}: {formatNumber(activePoint.transactions_count)} txns
                </div>
              )}

              <svg
                viewBox="0 0 480 84"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {yTicks.map((t, idx) => (
                  <line
                    key={idx}
                    x1={0}
                    y1={t.y}
                    x2={480}
                    y2={t.y}
                    stroke="var(--chart-grid)"
                    strokeWidth="1"
                    strokeDasharray="2 4"
                  />
                ))}

                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--chart-line)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {points.map((pt, idx) => (
                  <g key={`${pt.date}-${idx}`}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredIdx === idx ? 3.5 : 0}
                      fill="var(--chart-line)"
                      stroke="var(--text-primary)"
                      strokeWidth="1.25"
                    />
                    <rect
                      x={Math.max(0, pt.x - 16)}
                      y={0}
                      width={32}
                      height={84}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between pl-9 text-[11px] text-[var(--text-muted)] tabular-nums">
            <span>{firstDate}</span>
            <span>{lastDate}</span>
          </div>
        </>
      )}
    </div>
  );
}
