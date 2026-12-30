export interface ExplorerStats {
  average_block_time: number;
  coin_price: string | null;
  coin_price_change_percentage: number | null;
  gas_prices: {
    slow: number;
    average: number;
    fast: number;
  } | null;
  total_addresses: string;
  total_blocks: string;
  total_transactions: string;
  transactions_today: string;
}

export interface BlockItem {
  height: number;
  hash: string;
  timestamp: string;
  transaction_count: number;
  miner: {
    hash: string;
    name: string | null;
  };
  rewards?: Array<{ reward: string; type: string }>;
}

export interface TransactionItem {
  hash: string;
  timestamp: string;
  from: {
    hash: string;
    name: string | null;
  };
  to: {
    hash: string;
    name: string | null;
  } | null;
  value: string;
  fee: {
    value: string;
  } | null;
  status: string;
  method: string | null;
  transaction_types: string[];
  block_number: number;
}

export interface DailyTxPoint {
  date: string;
  transactions_count: number;
}

export const FALLBACK_STATS: ExplorerStats = {
  average_block_time: 3000,
  coin_price: null,
  coin_price_change_percentage: null,
  gas_prices: { slow: 1.0, average: 1.0, fast: 1.0 },
  total_addresses: "207281",
  total_blocks: "23504839",
  total_transactions: "6475025",
  transactions_today: "10690",
};

export const FALLBACK_CHART: DailyTxPoint[] = [
  { date: "2026-12-15", transactions_count: 9800 },
  { date: "2026-12-16", transactions_count: 10250 },
  { date: "2026-12-17", transactions_count: 9400 },
  { date: "2026-12-18", transactions_count: 10800 },
  { date: "2026-12-19", transactions_count: 11200 },
  { date: "2026-12-20", transactions_count: 9100 },
  { date: "2026-12-21", transactions_count: 8400 },
  { date: "2026-12-22", transactions_count: 10100 },
  { date: "2026-12-23", transactions_count: 10950 },
  { date: "2026-12-24", transactions_count: 10400 },
  { date: "2026-12-25", transactions_count: 10690 },
];

export const FALLBACK_BLOCKS: BlockItem[] = [
  {
    height: 23507156,
    hash: "0x588d3b5164a5539fb4deed07537a0724cdc771ba07bfc4009941c73529eef34e",
    timestamp: "2026-12-29T10:23:24.000Z",
    transaction_count: 0,
    miner: { hash: "0x15000000000000000000000000000000000090a9", name: null },
    rewards: [],
  },
  {
    height: 23507155,
    hash: "0x30654a3af003d8ec4efd08475c5c00bd1f31efb9bcbb672e923f4d8ce7ca205e",
    timestamp: "2026-12-29T10:23:21.000Z",
    transaction_count: 0,
    miner: { hash: "0x15000000000000000000000000000000000090a9", name: null },
    rewards: [],
  },
  {
    height: 23507154,
    hash: "0x90654a3af003d8ec4efd08475c5c00bd1f31efb9bcbb672e923f4d8ce7ca2051",
    timestamp: "2026-12-29T10:23:18.000Z",
    transaction_count: 0,
    miner: { hash: "0x110000000000000000000000000000000000a64E", name: null },
    rewards: [],
  },
];

export const FALLBACK_TXS: TransactionItem[] = [
  {
    hash: "0x299fd90000000000000000000000000000000000000000000000000000006817",
    timestamp: "2026-12-29T10:18:24.000Z",
    from: { hash: "0x3a0000000000000000000000000000000000b3A8", name: null },
    to: { hash: "0x0000000000000000000000000000000000001000", name: null },
    value: "0",
    fee: { value: "0" },
    status: "ok",
    method: "0xf340fa01",
    transaction_types: ["contract_call"],
    block_number: 23507151,
  },
  {
    hash: "0x196494000000000000000000000000000000000000000000000000000000430a",
    timestamp: "2026-12-29T10:17:24.000Z",
    from: { hash: "0x060000000000000000000000000000000000BA6A", name: null },
    to: { hash: "0x0000000000000000000000000000000000001000", name: null },
    value: "20000000000000",
    fee: { value: "0" },
    status: "ok",
    method: "0xf340fa01",
    transaction_types: ["contract_call"],
    block_number: 23507148,
  },
  {
    hash: "0x99106b00000000000000000000000000000000000000000000000000000008b3",
    timestamp: "2026-12-29T10:17:24.000Z",
    from: { hash: "0xfc0000000000000000000000000000000000b4E5", name: null },
    to: { hash: "0x20000000000000000000000000000000000098A9", name: null },
    value: "670000000000000000000",
    fee: { value: "20000000000000" },
    status: "ok",
    method: null,
    transaction_types: ["coin_transfer"],
    block_number: 23507146,
  },
  {
    hash: "0x88ebc10000000000000000000000000000000000000000000000000000006040",
    timestamp: "2026-12-29T10:17:24.000Z",
    from: { hash: "0xf9000000000000000000000000000000000050ED", name: null },
    to: { hash: "0x0000000000000000000000000000000000001000", name: null },
    value: "20000000000000",
    fee: { value: "0" },
    status: "ok",
    method: "0xf340fa01",
    transaction_types: ["contract_call"],
    block_number: 23507142,
  },
  {
    hash: "0xa386ff0000000000000000000000000000000000000000000000000000008350",
    timestamp: "2026-12-29T10:17:24.000Z",
    from: { hash: "0x920000000000000000000000000000000000dF01", name: null },
    to: { hash: "0x6c00000000000000000000000000000000002bcC", name: null },
    value: "300000000000000000000",
    fee: { value: "20000000000000" },
    status: "ok",
    method: null,
    transaction_types: ["coin_transfer"],
    block_number: 23507140,
  },
  {
    hash: "0xbb6719000000000000000000000000000000000000000000000000000000fcd3",
    timestamp: "2026-12-29T10:15:24.000Z",
    from: { hash: "0x15000000000000000000000000000000000090a9", name: null },
    to: { hash: "0x0000000000000000000000000000000000001000", name: null },
    value: "20000000000000",
    fee: { value: "0" },
    status: "ok",
    method: "0xf340fa01",
    transaction_types: ["contract_call"],
    block_number: 23507135,
  },
];
