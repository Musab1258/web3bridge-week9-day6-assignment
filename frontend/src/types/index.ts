export interface TokenStats {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
  maxSupply: string;
  remainingSupply: string;
  requestAmount: string;
  owner: string;
  cooldown: string;
}

export interface UserInfo {
  balance: string;
  cooldownRemaining: number;
  nextRequestTime: number;
  allowance: string;
}

export type TxStatus = {
  type: "success" | "error" | "pending";
  message: string;
};

export type WriteOp = "requestToken" | "mint" | "transfer" | "approve" | null;

// ── EIP-1193 provider interface ───────────────────────────────────────────────
export interface EIP1193Provider {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on(event: string, handler: (...args: unknown[]) => void): void;
  removeListener(event: string, handler: (...args: unknown[]) => void): void;
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  isBraveWallet?: boolean;
  // EIP-6963 / multi-wallet
  providers?: EIP1193Provider[];
}

// Note: window.ethereum is declared by @reown/appkit-polyfills as
// Record<string, unknown>. We keep our richer type in a local variable
// rather than re-declaring on Window to avoid the type conflict.
