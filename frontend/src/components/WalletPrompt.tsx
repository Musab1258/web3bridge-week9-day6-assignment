import type { FC } from "react";
import { AppKitConnectButton } from "@reown/appkit/react";

interface Props {
  onConnect?:    () => void;
  isConnecting?: boolean;
  hasWallet?:    boolean;
  error?:        string | null;
}

// Props kept for API compatibility — AppKit's button handles its own state.
export const WalletPrompt: FC<Props> = () => (
  <div className="wallet-prompt">
    <div className="wallet-prompt-icon">
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
        <rect x="4" y="12" width="40" height="28" rx="4"
          stroke="var(--accent)" strokeWidth="2.5"/>
        <path d="M4 20h40" stroke="var(--accent)" strokeWidth="2.5"/>
        <circle cx="34" cy="30" r="3" fill="var(--accent)"/>
        <path d="M12 8h16" stroke="var(--accent)"
          strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    </div>

    <h2 className="wallet-prompt-title">Connect your wallet</h2>

    <p className="wallet-prompt-text">
      Connect any EVM wallet to claim FCT tokens, check your balance,
      and send tokens. Supports MetaMask, WalletConnect, Coinbase Wallet,
      and more.
    </p>

    {/*
      AppKitConnectButton opens the full wallet-selection modal.
      It handles: installed browser wallets, WalletConnect QR, mobile deep-links.
    */}
    <AppKitConnectButton
      size="lg"
      label="Connect Wallet"
    />

    <p className="wallet-prompt-hint">
      Make sure your wallet is set to{" "}
      <strong>Lisk Sepolia</strong> (chain 4202). AppKit can add the
      network automatically if needed.
    </p>
  </div>
);
