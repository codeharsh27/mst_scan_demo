import { Suspense } from "react";
import { Fuel, Gauge, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/States";
import { getExplorerHomeData } from "@/lib/api/fetchExplorer";

async function GasTrackerContent() {
  const { stats } = await getExplorerHomeData();
  const slow = stats.gas_prices?.slow ?? 1.0;
  const average = stats.gas_prices?.average ?? 1.0;
  const fast = stats.gas_prices?.fast ?? 1.0;

  const tiers = [
    { label: "Slow", gwei: slow, time: "~6 sec", icon: Fuel, accent: "text-[var(--text-secondary)]" },
    { label: "Average", gwei: average, time: "~3 sec", icon: Gauge, accent: "text-[var(--status-success)]" },
    { label: "Fast", gwei: fast, time: "< 3 sec", icon: Zap, accent: "text-[var(--accent-link)]" },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {tiers.map((tier) => {
        const Icon = tier.icon;
        return (
          <Panel key={tier.label} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">{tier.label}</span>
              <Icon className={`h-4 w-4 ${tier.accent}`} />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
              {tier.gwei} Gwei
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Estimated confirmation: {tier.time}
            </p>
          </Panel>
        );
      })}
    </div>
  );
}

export default function GasTrackerPage() {
  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="MST Gas Tracker"
          description="Live gas price tiers on MST Mainnet"
          breadcrumb="Gas tracker"
        />
        <Suspense
          fallback={
            <Panel className="p-6 space-y-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-16 w-full" />
            </Panel>
          }
        >
          <GasTrackerContent />
        </Suspense>
      </main>
    </>
  );
}
