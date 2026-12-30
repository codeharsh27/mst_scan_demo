export function truncateHash(hash: string, start = 8, end = 4): string {
  if (!hash) return "";
  if (hash.length <= start + end + 3) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}

export function truncateAddress(address: string, start = 4, end = 4): string {
  if (!address) return "";
  if (address.length <= start + end + 3) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

export function formatNumber(value: string | number | undefined): string {
  if (value === undefined || value === null || value === "") return "0";
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat("en-US").format(num);
}

export function formatMstc(weiValue: string | number | undefined, maxDecimals = 5): string {
  if (!weiValue || weiValue === "0") return "0 MSTC";
  try {
    const wei = BigInt(weiValue);
    if (wei === BigInt(0)) return "0 MSTC";
    const divisor = BigInt("1000000000000000000");
    const whole = wei / divisor;
    const remainder = wei % divisor;
    if (remainder === BigInt(0)) {
      return `${formatNumber(whole.toString())} MSTC`;
    }
    const fracStr = remainder.toString().padStart(18, "0").slice(0, maxDecimals).replace(/0+$/, "");
    if (!fracStr) {
      if (whole === BigInt(0) && remainder > BigInt(0)) {
        return `<0.${"0".repeat(Math.max(0, maxDecimals - 1))}1 MSTC`;
      }
      return `${formatNumber(whole.toString())} MSTC`;
    }
    return `${formatNumber(whole.toString())}.${fracStr} MSTC`;
  } catch {
    return "0 MSTC";
  }
}

export function formatRelativeTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return "just now";
  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
