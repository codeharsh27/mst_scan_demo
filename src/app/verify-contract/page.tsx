"use client";

import { useState, FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormControls";

export default function VerifyContractPage() {
  const [address, setAddress] = useState("");
  const [compiler, setCompiler] = useState("v0.8.24+commit.e11b9ed9");
  const [method, setMethod] = useState("Solidity (Single file)");
  const [sourceCode, setSourceCode] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!address.trim()) return;
    setSubmitted(true);
  };

  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Verify & Publish Contract Source Code"
          description="Verify smart contract bytecode on MST Mainnet"
          breadcrumb="Verify contract"
        />

        <Panel className="max-w-2xl p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">
                Contract Address
              </label>
              <Input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="0x..."
                className="mt-1.5 font-mono"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--text-primary)]">
                  Verification Method
                </label>
                <Select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="mt-1.5 h-9 w-full"
                >
                  <option>Solidity (Single file)</option>
                  <option>Solidity (Standard JSON input)</option>
                  <option>Solidity (Multi-part files)</option>
                  <option>Vyper (Contract)</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-primary)]">
                  Compiler Version
                </label>
                <Input
                  type="text"
                  value={compiler}
                  onChange={(e) => setCompiler(e.target.value)}
                  className="mt-1.5 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)]">
                Contract Source Code
              </label>
              <textarea
                rows={8}
                value={sourceCode}
                onChange={(e) => setSourceCode(e.target.value)}
                placeholder="// SPDX-License-Identifier: MIT&#10;pragma solidity ^0.8.24;"
                className="mt-1.5 w-full rounded-[8px] border border-[var(--border-secondary-btn)] bg-[var(--bg-surface)] p-3 font-mono text-base md:text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] transition-colors focus:border-[var(--accent-link)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-link)]/25"
              />
            </div>

            <Button type="submit" variant="primary">
              Verify &amp; Publish
            </Button>

            {submitted && (
              <div className="flex items-center gap-2 rounded-[10px] border border-[var(--status-success)]/30 bg-[var(--status-success)]/15 px-3.5 py-2.5 text-xs text-[var(--status-success)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Verification request queued for{" "}
                  <code className="font-mono font-semibold">{address}</code>.
                </span>
              </div>
            )}
          </form>
        </Panel>
      </main>
    </>
  );
}
