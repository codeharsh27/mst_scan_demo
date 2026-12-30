import { cookies } from "next/headers";
import { getApiBaseUrl, NETWORK_COOKIE_NAME, parseNetwork } from "@/lib/network";
import {
  BlockItem,
  DailyTxPoint,
  ExplorerStats,
  FALLBACK_BLOCKS,
  FALLBACK_CHART,
  FALLBACK_STATS,
  FALLBACK_TXS,
  TransactionItem,
} from "./blockscout";

async function getServerBaseUrl(): Promise<string> {
  try {
    const cookieStore = await cookies();
    const network = parseNetwork(cookieStore.get(NETWORK_COOKIE_NAME)?.value);
    return getApiBaseUrl(network);
  } catch {
    return getApiBaseUrl("mainnet");
  }
}

async function safeFetchJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const baseUrl = await getServerBaseUrl();
    const res = await fetch(`${baseUrl}${path}`, {
      next: { revalidate: 10 },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export interface ExplorerHomeData {
  stats: ExplorerStats;
  blocks: BlockItem[];
  transactions: TransactionItem[];
  chartData: DailyTxPoint[];
  isLive: boolean;
}

export interface DetailedBlock extends BlockItem {
  size?: number;
  gas_used?: string;
  gas_limit?: string;
  base_fee_per_gas?: string;
  parent_hash?: string;
  nonce?: string;
  difficulty?: string;
}

export interface DetailedTransaction extends TransactionItem {
  gas_used?: string;
  gas_limit?: string;
  gas_price?: string;
  confirmations?: number;
  nonce?: number;
  raw_input?: string;
  result?: string;
}

export interface AddressDetail {
  hash: string;
  name: string | null;
  coin_balance: string | null;
  is_contract: boolean;
  is_verified: boolean;
  transactions_count?: string | number;
  token_transfers_count?: string | number;
  exchange_rate?: string | null;
}

export interface TokenItem {
  address_hash: string;
  name: string | null;
  symbol: string | null;
  decimals: string | null;
  type: string;
  holders_count: string | null;
  total_supply: string | null;
}

export interface SearchResultItem {
  type: string;
  name?: string | null;
  symbol?: string | null;
  address?: string;
  address_hash?: string;
  tx_hash?: string;
  block_number?: number;
  block_hash?: string;
}

export const FALLBACK_TOKENS: TokenItem[] = [
  {
    address_hash: "0xA7060B2ac04c9b4d6BfC2D688953fC959Ef07C6e",
    name: "ValidatorNodeFractionToken",
    symbol: "VNFT",
    decimals: null,
    type: "ERC-721",
    holders_count: "90973",
    total_supply: "594302",
  },
  {
    address_hash: "0x0000000000000000000000000000000000001000",
    name: "Wrapped MSTC",
    symbol: "WMSTC",
    decimals: "18",
    type: "ERC-20",
    holders_count: "14280",
    total_supply: "2500000000000000000000000",
  },
];

export async function getExplorerHomeData(): Promise<ExplorerHomeData> {
  const [stats, blocks, transactions, chartResponse] = await Promise.all([
    safeFetchJson<ExplorerStats>("/stats", FALLBACK_STATS),
    safeFetchJson<BlockItem[]>("/main-page/blocks", FALLBACK_BLOCKS),
    safeFetchJson<TransactionItem[]>("/main-page/transactions", FALLBACK_TXS),
    safeFetchJson<{ chart_data?: DailyTxPoint[] }>(
      "/stats/charts/transactions",
      { chart_data: FALLBACK_CHART }
    ),
  ]);

  const chartData =
    chartResponse.chart_data && chartResponse.chart_data.length > 0
      ? [...chartResponse.chart_data].slice(0, 14).reverse()
      : FALLBACK_CHART;

  const isLive = stats.total_blocks !== FALLBACK_STATS.total_blocks;

  return {
    stats,
    blocks: Array.isArray(blocks) && blocks.length > 0 ? blocks : FALLBACK_BLOCKS,
    transactions:
      Array.isArray(transactions) && transactions.length > 0
        ? transactions
        : FALLBACK_TXS,
    chartData,
    isLive,
  };
}

export async function getBlocksList(): Promise<DetailedBlock[]> {
  const res = await safeFetchJson<{ items?: DetailedBlock[] }>("/blocks", {});
  if (res.items && res.items.length > 0) return res.items;
  return safeFetchJson<DetailedBlock[]>("/main-page/blocks", FALLBACK_BLOCKS);
}

export async function getTransactionsList(): Promise<TransactionItem[]> {
  const res = await safeFetchJson<{ items?: TransactionItem[] }>(
    "/transactions",
    {}
  );
  if (res.items && res.items.length > 0) return res.items;
  return safeFetchJson<TransactionItem[]>(
    "/main-page/transactions",
    FALLBACK_TXS
  );
}

export async function getTransactionsPage(): Promise<{
  items: TransactionItem[];
  nextPageParams: Record<string, string | number> | null;
  isLive: boolean;
}> {
  const res = await safeFetchJson<{
    items?: TransactionItem[];
    next_page_params?: Record<string, string | number> | null;
  }>("/transactions", {});
  if (res.items && res.items.length > 0) {
    return {
      items: res.items,
      nextPageParams: res.next_page_params ?? null,
      isLive: true,
    };
  }
  const mainItems = await safeFetchJson<TransactionItem[]>(
    "/main-page/transactions",
    FALLBACK_TXS
  );
  const isLive = mainItems !== FALLBACK_TXS && mainItems.length > 0;
  return {
    items: mainItems.length > 0 ? mainItems : FALLBACK_TXS,
    nextPageParams: null,
    isLive,
  };
}

export async function getBlockDetail(id: string): Promise<DetailedBlock | null> {
  return safeFetchJson<DetailedBlock | null>(`/blocks/${encodeURIComponent(id)}`, null);
}

export async function getBlockTransactions(id: string): Promise<TransactionItem[]> {
  const res = await safeFetchJson<{ items?: TransactionItem[] }>(
    `/blocks/${encodeURIComponent(id)}/transactions`,
    {}
  );
  return res.items ?? [];
}

export async function getTransactionDetail(
  hash: string
): Promise<DetailedTransaction | null> {
  return safeFetchJson<DetailedTransaction | null>(
    `/transactions/${encodeURIComponent(hash)}`,
    null
  );
}

export async function getAddressDetail(addr: string): Promise<AddressDetail | null> {
  return safeFetchJson<AddressDetail | null>(
    `/addresses/${encodeURIComponent(addr)}`,
    null
  );
}

export async function getAddressTransactions(
  addr: string
): Promise<TransactionItem[]> {
  const res = await safeFetchJson<{ items?: TransactionItem[] }>(
    `/addresses/${encodeURIComponent(addr)}/transactions`,
    {}
  );
  return res.items ?? [];
}

export async function getTokensList(): Promise<TokenItem[]> {
  const res = await safeFetchJson<{ items?: TokenItem[] }>("/tokens", {});
  if (res.items && res.items.length > 0) return res.items;
  return FALLBACK_TOKENS;
}

export async function searchExplorer(query: string): Promise<SearchResultItem[]> {
  const res = await safeFetchJson<{ items?: SearchResultItem[] }>(
    `/search?q=${encodeURIComponent(query)}`,
    {}
  );
  return res.items ?? [];
}

export interface TopAccountItem {
  hash: string;
  coin_balance: string;
  transactions_count?: string | number;
  is_contract?: boolean;
  name?: string | null;
}

export interface VerifiedContractItem {
  address: {
    hash: string;
    name?: string | null;
  };
  language?: string;
  compiler_version?: string;
  optimization_enabled?: boolean;
  transactions_count?: number;
  verified_at?: string;
}

export interface TokenTransferItem {
  transaction_hash?: string;
  tx_hash?: string;
  timestamp: string;
  from: { hash: string };
  to: { hash: string };
  token: {
    name: string | null;
    symbol: string | null;
    type: string;
    address_hash: string;
  };
  total: {
    value?: string;
    token_id?: string;
    decimals: string | null;
  } | null;
}

export async function getTopAccounts(): Promise<TopAccountItem[]> {
  const res = await safeFetchJson<{ items?: TopAccountItem[] }>("/addresses", {});
  if (res.items && res.items.length > 0) return res.items;
  const txs = await safeFetchJson<TransactionItem[]>(
    "/main-page/transactions",
    FALLBACK_TXS
  );
  const seen = new Set<string>();
  const derived: TopAccountItem[] = [];
  for (const tx of txs) {
    for (const party of [tx.from, tx.to]) {
      if (party?.hash && !seen.has(party.hash)) {
        seen.add(party.hash);
        derived.push({
          hash: party.hash,
          coin_balance: tx.value || "0",
          transactions_count: 1,
          is_contract: party.hash.endsWith("1000"),
          name: party.name,
        });
      }
    }
  }
  return derived;
}

export async function getVerifiedContracts(): Promise<VerifiedContractItem[]> {
  const res = await safeFetchJson<{ items?: VerifiedContractItem[] }>(
    "/smart-contracts",
    {}
  );
  return res.items ?? [];
}

export async function getTokenTransfers(): Promise<TokenTransferItem[]> {
  const res = await safeFetchJson<{ items?: TokenTransferItem[] }>(
    "/token-transfers",
    {}
  );
  return res.items ?? [];
}
