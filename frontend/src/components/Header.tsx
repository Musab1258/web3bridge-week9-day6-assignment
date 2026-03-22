import type { FC } from "react";
import { AppKitButton } from "@reown/appkit/react";

interface Props {
  account?:        string | null;
  chainId?:        number | null;
  isConnecting?:   boolean;
  isWrongNetwork?: boolean;
  hasWallet?:      boolean;
  onConnect?:      () => void;
  onDisconnect?:   () => void;
}

export const Header: FC<Props> = ({ isWrongNetwork }) => (
  <header className="header">
    <div className="header-inner">
      {/* Brand */}
      <div className="header-brand">
        <div className="brand-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" stroke="var(--accent)" strokeWidth="2"/>
            <path d="M14 6 L18 14 L14 12 L10 14 Z" fill="var(--accent)"/>
            <path d="M14 22 L10 14 L14 16 L18 14 Z" fill="var(--accent)" opacity="0.6"/>
          </svg>
        </div>
        <div>
          <h1 className="brand-title">FCT Faucet</h1>
          <p className="brand-sub">FaucetToken · ERC-20</p>
        </div>
      </div>

      {/* Right side: wrong-network badge + AppKit connect/account button */}
      <div className="header-right">
        {isWrongNetwork && (
          <div className="chain-badge chain-badge--wrong">
            <span className="chain-dot" />
            Wrong Network
          </div>
        )}

        {/*
          AppKitButton renders context-aware UI automatically:
          • "Connect Wallet" when disconnected  (opens the modal with all wallets)
          • Truncated address + network badge   when connected
          • Loading spinner                     while connecting
        */}
        <AppKitButton
          balance="hide"
          size="md"
          label="Connect Wallet"
        />
      </div>
    </div>
  </header>
);
