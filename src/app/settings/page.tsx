"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/FormControls";
import { Toast } from "@/components/ui/Overlay";

export default function SettingsPage() {
  const [network, setNetwork] = useState("MST Mainnet (Chain ID 4646)");
  const [unit, setUnit] = useState("MSTC");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Explorer Settings"
          description="Configure network, display units, and live refresh preferences"
          breadcrumb="Settings"
        />

        <Panel className="max-w-2xl space-y-5 p-5">
          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              Active Network
            </label>
            <Select
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
              className="mt-1.5 h-9 w-full"
            >
              <option>MST Mainnet (Chain ID 4646)</option>
              <option>MST Testnet</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              Native Currency Unit
            </label>
            <Select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="mt-1.5 h-9 w-full"
            >
              <option value="MSTC">MSTC</option>
              <option value="Gwei">Gwei</option>
              <option value="Wei">Wei</option>
            </Select>
          </div>

          <div className="flex items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div>
              <p className="text-xs font-medium text-[var(--text-primary)]">
                Live Block Polling
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Automatically refresh blocks and transactions every 10 seconds
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              aria-pressed={autoRefresh}
              aria-label="Toggle live block polling"
              className={`h-6 w-11 rounded-full transition-colors p-0.5 ${
                autoRefresh ? "bg-[var(--btn-primary-bg)]" : "bg-[var(--bg-tag)]"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full shadow-xs transition-transform ${
                  autoRefresh
                    ? "translate-x-5 bg-[var(--btn-primary-text)]"
                    : "translate-x-0 bg-[var(--bg-surface)]"
                }`}
              />
            </button>
          </div>

          <div className="pt-1">
            <Button type="button" variant="primary" onClick={handleSave}>
              {saved && <Check className="h-3.5 w-3.5 text-[var(--status-success)]" />}
              <span>{saved ? "Preferences Saved" : "Save Preferences"}</span>
            </Button>
          </div>
        </Panel>

        <Toast message="Preferences saved" visible={saved} />
      </main>
    </>
  );
}
