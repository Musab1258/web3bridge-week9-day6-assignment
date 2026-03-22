import { type FC, useState } from "react";
import { ethers } from "ethers";

interface Props {
  symbol: string;
  remainingSupply: string;
  onMint: (to: string, amount: string) => void;
  loading: boolean;
}

export const MintCard: FC<Props> = ({ symbol, remainingSupply, onMint, loading }) => {
  const [to, setTo]         = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<{ to?: string; amount?: string }>({});

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!ethers.isAddress(to))         errs.to     = "Invalid Ethereum address";
    if (!amount || Number(amount) <= 0) errs.amount = "Enter a positive amount";
    if (Number(amount) > Number(remainingSupply))
      errs.amount = `Exceeds remaining supply (${parseFloat(remainingSupply).toLocaleString()})`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onMint(to, amount);
      setTo("");
      setAmount("");
      setErrors({});
    }
  };

  return (
    <div className="card card--mint">
      <div className="card-header">
        <div className="card-icon card-icon--mint">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
        </div>
        <div>
          <h3 className="card-title">
            Mint
            <span className="owner-badge">Owner only</span>
          </h3>
          <p className="card-sub">
            {parseFloat(remainingSupply).toLocaleString()} {symbol} remaining
          </p>
        </div>
      </div>

      <div className="card-body">
        <div className="form-group">
          <label className="form-label">Recipient Address</label>
          <input
            className={`form-input ${errors.to ? "form-input--error" : ""}`}
            placeholder="0x…"
            value={to}
            onChange={(e) => { setTo(e.target.value); setErrors((p) => ({ ...p, to: undefined })); }}
          />
          {errors.to && <p className="form-error">{errors.to}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Amount ({symbol})</label>
          <div className="input-row">
            <input
              className={`form-input ${errors.amount ? "form-input--error" : ""}`}
              type="number"
              min="0"
              placeholder="0.0"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setErrors((p) => ({ ...p, amount: undefined })); }}
            />
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => setAmount(remainingSupply)}
            >
              Max
            </button>
          </div>
          {errors.amount && <p className="form-error">{errors.amount}</p>}
        </div>

        <button
          className="btn btn--accent btn--full"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? <><span className="spinner" /> Minting…</> : `Mint ${symbol}`}
        </button>
      </div>
    </div>
  );
};
