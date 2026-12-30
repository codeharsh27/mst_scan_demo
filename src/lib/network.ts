export type NetworkId = "mainnet" | "testnet";

export const NETWORK_COOKIE_NAME = "mst_network";
export const NETWORK_STORAGE_KEY = "mst_network";

export interface TechAssetsAvailability {
  hasLightBg: boolean;
  hasDarkBg: boolean;
  hasHero: boolean;
}

export function parseNetwork(value?: string | null): NetworkId {
  return value === "testnet" ? "testnet" : "mainnet";
}

export function getApiBaseUrl(network: NetworkId): string {
  return network === "testnet"
    ? "https://testnet.mstscan.com/api/v2"
    : "https://mstscan.com/api/v2";
}

export function getChainConfig(network: NetworkId) {
  if (network === "testnet") {
    return {
      id: "mst-testnet",
      label: "Testnet",
      fullLabel: "MST Testnet",
      chainIdHex: "0x1227",
      chainIdDec: 4647,
      rpcUrl: "https://testnet-rpc.mstblockchain.com",
      explorerUrl: "https://testnet.mstscan.com",
    };
  }
  return {
    id: "mst-mainnet",
    label: "Mainnet",
    fullLabel: "MST Mainnet",
    chainIdHex: "0x1226",
    chainIdDec: 4646,
    rpcUrl: "https://rpc.mstblockchain.com",
    explorerUrl: "https://mstscan.com",
  };
}
