import type { FC } from "react";
import { useCountdown } from "../hooks/useCountdown";

interface Props {
  symbol: string;
  requestAmount: string;
  nextRequestTime: number;  // unix ts, 0 = can request
  onRequest: () => void;
  loading: boolean;
  connected: boolean;
}

export const FaucetCard: FC<Props> = ({
  symbol, requestAmount, nextRequestTime, onRequest, loading, connected,
}) => {
  const { formatted, isExpired } = useCountdown(nextRequestTime);
  const canRequest = connected && isExpired && !loading;

  return (
    <div className="card card--faucet">
      <div className="card-header">
        <div className="card-icon card-icon--faucet">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L8 6H4v4l4 4v8h8v-8l4-4V6h-4L12 2z"/>
            <circle cx="12" cy="16" r="1" fill="currentColor"/>
          </svg>
        </div>
        <div>
          <h3 className="card-title">Faucet</h3>
          <p className="card-sub">Claim {requestAmount} {symbol} every 24 hours</p>
        </div>
      </div>

      <div className="card-body">
        {!connected ? (
          <div className="faucet-hint">Connect your wallet to claim tokens</div>
        ) : !isExpired ? (
          <div className="cooldown-display">
            <div className="cooldown-label">Next claim in</div>
            <div className="cooldown-timer">{formatted}</div>
            <div className="cooldown-bar-wrap">
              <CooldownBar nextRequestTime={nextRequestTime} />
            </div>
            <p className="cooldown-note">This cooldown is per-address — other wallets are unaffected.</p>
          </div>
        ) : (
          <div className="faucet-ready">
            <div className="ready-badge">Ready to claim</div>
            <p className="ready-amount">+{requestAmount} {symbol}</p>
          </div>
        )}

        <button
          className="btn btn--primary btn--full btn--lg"
          onClick={onRequest}
          disabled={!canRequest}
        >
          {loading ? (
            <><span className="spinner" /> Claiming…</>
          ) : !connected ? (
            "Connect Wallet First"
          ) : !isExpired ? (
            `Retry in ${formatted ?? "…"}`
          ) : (
            `Claim ${requestAmount} ${symbol}`
          )}
        </button>
      </div>
    </div>
  );
};

// Mini progress bar showing how much of the 24 h cooldown has elapsed
const CooldownBar: FC<{ nextRequestTime: number }> = ({ nextRequestTime }) => {
  const COOLDOWN = 86400;
  const { seconds } = useCountdown(nextRequestTime);
  const elapsed = COOLDOWN - seconds;
  const pct = Math.min(100, (elapsed / COOLDOWN) * 100);
  return (
    <div className="cd-bar-track">
      <div className="cd-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
};
