export type MethodCategory =
  | "contract_call"
  | "coin_transfer"
  | "token_transfer"
  | "contract_creation"
  | "approve"
  | "other";

interface ChipPalette {
  bg: string;
  text: string;
  border: string;
}

const METHOD_PALETTE: Record<MethodCategory, ChipPalette> = {
  contract_call: {
    bg: "var(--chip-contract-call-bg)",
    text: "var(--chip-contract-call-text)",
    border: "var(--chip-contract-call-border)",
  },
  coin_transfer: {
    bg: "var(--chip-coin-transfer-bg)",
    text: "var(--chip-coin-transfer-text)",
    border: "var(--chip-coin-transfer-border)",
  },
  token_transfer: {
    bg: "var(--chip-token-transfer-bg)",
    text: "var(--chip-token-transfer-text)",
    border: "var(--chip-token-transfer-border)",
  },
  contract_creation: {
    bg: "var(--chip-contract-creation-bg)",
    text: "var(--chip-contract-creation-text)",
    border: "var(--chip-contract-creation-border)",
  },
  approve: {
    bg: "var(--chip-approve-bg)",
    text: "var(--chip-approve-text)",
    border: "var(--chip-approve-border)",
  },
  other: {
    bg: "var(--chip-other-bg)",
    text: "var(--chip-other-text)",
    border: "var(--chip-other-border)",
  },
};

export interface MethodChipResolution {
  category: MethodCategory;
  label: string;
}

export function resolveMethodChip(
  transactionTypes?: string[] | null,
  method?: string | null,
  context?: "coin" | "token"
): MethodChipResolution {
  const types = (transactionTypes ?? []).map((t) => t.toLowerCase());
  const rawMethod = (method ?? "").trim();
  const ml = rawMethod.toLowerCase();

  // Approve variants (API returns method="approve" with transaction_types=["contract_call"])
  if (
    ml === "approve" ||
    ml === "approveall" ||
    ml === "setapprovalforall" ||
    ml === "increaseallowance" ||
    ml === "decreaseallowance"
  ) {
    return { category: "approve", label: "Approve" };
  }

  // Contract creation
  if (
    types.includes("contract_creation") ||
    ml === "contract_creation" ||
    ml === "contract creation" ||
    ml === "contract create"
  ) {
    return { category: "contract_creation", label: "Contract creation" };
  }

  // Plain "Transfer" / ERC-20 transferFrom / safeTransferFrom disambiguated by types or context
  if (ml === "transfer" || ml === "transferfrom" || ml === "safetransferfrom") {
    if (
      types.includes("token_transfer") ||
      types.includes("token_minting") ||
      types.includes("token_burning") ||
      context === "token"
    ) {
      return { category: "token_transfer", label: "Token transfer" };
    }
    if (types.includes("coin_transfer") || context === "coin") {
      return { category: "coin_transfer", label: "Coin transfer" };
    }
  }

  // Token transfers (including token_minting / token_burning)
  if (
    types.includes("token_transfer") ||
    types.includes("token_minting") ||
    types.includes("token_burning") ||
    ml === "token_transfer" ||
    ml === "token transfer"
  ) {
    return { category: "token_transfer", label: "Token transfer" };
  }

  // Contract call
  if (
    types.includes("contract_call") ||
    ml === "contract_call" ||
    ml === "contract call"
  ) {
    return { category: "contract_call", label: "Contract call" };
  }

  // Coin transfer
  if (
    types.includes("coin_transfer") ||
    ml === "coin_transfer" ||
    ml === "coin transfer"
  ) {
    return { category: "coin_transfer", label: "Coin transfer" };
  }

  // Unknown / other methods fall back to neutral grey
  const isHexSelector = /^0x[0-9a-f]+$/i.test(rawMethod);
  const label =
    rawMethod && !isHexSelector ? rawMethod.slice(0, 18) : "Other";
  return { category: "other", label };
}

export function MethodChip({
  transactionTypes,
  method,
  context,
  className = "",
}: {
  transactionTypes?: string[] | null;
  method?: string | null;
  context?: "coin" | "token";
  className?: string;
}) {
  const { category, label } = resolveMethodChip(
    transactionTypes,
    method,
    context
  );
  const palette = METHOD_PALETTE[category];

  return (
    <span
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
      }}
      className={`inline-flex h-6 items-center rounded-full border px-[10px] text-[12px] font-medium leading-none whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  );
}
