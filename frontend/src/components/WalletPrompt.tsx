import type { FC } from "react";

interface Props {
  onConnect: () => void;
  isConnecting: boolean;
  error: string | null;
}

export const WalletPrompt: FC<Props> = ({ onConnect, isConnecting, error }) => (
  <div className="wallet-prompt">
    <div className="wallet-prompt-icon">
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
        <rect x="4" y="12" width="40" height="28" rx="4" stroke="var(--accent)" strokeWidth="2.5"/>
        <path d="M4 20h40" stroke="var(--accent)" strokeWidth="2.5"/>
        <circle cx="34" cy="30" r="3" fill="var(--accent)"/>
        <path d="M12 8h16" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    </div>
    <h2 className="wallet-prompt-title">Connect your wallet</h2>
    <p className="wallet-prompt-text">
      Connect MetaMask (or any EIP-1193 wallet) to interact with the FCT faucet,
      check your balance, and send tokens.
    </p>
    {error && <p className="wallet-prompt-error">{error}</p>}
    <button className="btn btn--primary btn--lg" onClick={onConnect} disabled={isConnecting}>
      {isConnecting ? <><span className="spinner" /> Connecting…</> : "Connect Wallet"}
    </button>
  </div>
);
