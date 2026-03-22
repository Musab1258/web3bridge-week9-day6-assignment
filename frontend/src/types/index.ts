export interface TokenStats {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
  maxSupply: string;
  remainingSupply: string;
  requestAmount: string;
  owner: string;
  cooldown: string; // seconds as string
}

export interface UserInfo {
  balance: string;
  cooldownRemaining: number; // seconds
  nextRequestTime: number;   // unix timestamp, 0 = can request
  allowance: string;
}

export type TxStatus = {
  type: "success" | "error" | "pending";
  message: string;
};

export type WriteOp = "requestToken" | "mint" | "transfer" | "approve" | null;

// Extend window for MetaMask
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}
