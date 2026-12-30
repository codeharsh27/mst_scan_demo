import { PageHeader } from "@/components/layout/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Tag } from "@/components/ui/StatusAndTag";
import { CopyButton } from "@/components/ui/CopyButton";

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/v2/stats",
    description: "Network overview: total blocks, transactions, addresses, gas prices, and average block time.",
  },
  {
    method: "GET",
    path: "/api/v2/blocks",
    description: "Paginated list of latest validated blocks on MST Mainnet.",
  },
  {
    method: "GET",
    path: "/api/v2/transactions",
    description: "Paginated list of latest validated transactions.",
  },
  {
    method: "GET",
    path: "/api/v2/blocks/{block_number_or_hash}",
    description: "Detailed metadata for a specific block height or hash.",
  },
  {
    method: "GET",
    path: "/api/v2/transactions/{transaction_hash}",
    description: "Full transaction receipt, gas usage, method call, and raw input data.",
  },
  {
    method: "GET",
    path: "/api/v2/addresses/{address_hash}",
    description: "Native MSTC balance, contract verification status, and address counters.",
  },
  {
    method: "GET",
    path: "/api/v2/tokens",
    description: "Indexed ERC-20, ERC-721, and ERC-1155 tokens on MST Mainnet.",
  },
  {
    method: "GET",
    path: "/api/v2/search?q={query}",
    description: "Unified search across addresses, transaction hashes, blocks, and tokens.",
  },
];

export default function ApiDocsPage() {
  const baseUrl = "https://mstscan.com";

  return (
    <>
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <PageHeader
          title="Developer API"
          description="Blockscout v2 REST API endpoints for MST Mainnet"
          breadcrumb="API Documentation"
        />

        <div className="space-y-4">
          <Panel className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Base URL
            </p>
            <div className="mt-2 flex items-center justify-between gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
              <code className="font-mono text-xs font-medium text-[var(--accent-hash)]">
                {baseUrl}
              </code>
              <CopyButton text={baseUrl} label="Copy base URL" />
            </div>
          </Panel>

          <Panel className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
              REST v2 Endpoints
            </h2>
            <div className="divide-y divide-[var(--border-subtle)]">
              {ENDPOINTS.map((ep) => (
                <div key={ep.path} className="py-3.5 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Tag className="font-mono text-[var(--status-success)] bg-[var(--status-success)]/15">
                        {ep.method}
                      </Tag>
                      <code className="font-mono text-xs text-[var(--text-primary)]">
                        {ep.path}
                      </code>
                    </div>
                    <CopyButton
                      text={`${baseUrl}${ep.path}`}
                      label="Copy endpoint URL"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{ep.description}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </main>
    </>
  );
}
