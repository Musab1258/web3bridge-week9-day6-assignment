import type { FC } from "react";

interface Props {
  account: string | null;
  chainId: number | null;
  isConnecting: boolean;
  isWrongNetwork: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

const CHAIN_NAMES: Record<number, string> = {
  11155111: "Sepolia",
  31337: "Localhost",
  1: "Mainnet",
};

export const Header: FC<Props> = ({
  account, chainId, isConnecting, isWrongNetwork, onConnect, onDisconnect,
}) => {
  const chainName = chainId ? (CHAIN_NAMES[chainId] ?? `Chain ${chainId}`) : null;

  return (
    <header className="header">
      <div className="header-inner">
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

        <div className="header-right">
          {chainName && (
            <div className={`chain-badge ${isWrongNetwork ? "chain-badge--wrong" : ""}`}>
              <span className="chain-dot" />
              {isWrongNetwork ? "Wrong Network" : chainName}
            </div>
          )}

          {account ? (
            <div className="wallet-connected">
              <span className="wallet-address">
                {account.slice(0, 6)}…{account.slice(-4)}
              </span>
              <button className="btn btn--ghost btn--sm" onClick={onDisconnect}>
                Disconnect
              </button>
            </div>
          ) : (
            <button
              className="btn btn--primary"
              onClick={onConnect}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <><span className="spinner" /> Connecting…</>
              ) : (
                "Connect Wallet"
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
