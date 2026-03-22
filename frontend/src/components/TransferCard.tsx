import { type FC, useState } from "react";
import { ethers } from "ethers";

interface Props {
  symbol: string;
  balance: string;
  onTransfer: (to: string, amount: string) => void;
  onApprove: (spender: string, amount: string) => void;
  loading: boolean;
}

type Tab = "transfer" | "approve";

export const TransferCard: FC<Props> = ({ symbol, balance, onTransfer, onApprove, loading }) => {
  const [tab, setTab]       = useState<Tab>("transfer");
  const [to, setTo]         = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<{ to?: string; amount?: string }>({});

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!ethers.isAddress(to))          errs.to     = "Invalid address";
    if (!amount || Number(amount) <= 0)  errs.amount = "Enter a positive amount";
    if (tab === "transfer" && Number(amount) > Number(balance))
      errs.amount = `Insufficient balance (${parseFloat(balance).toFixed(4)} ${symbol})`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (tab === "transfer") onTransfer(to, amount);
    else onApprove(to, amount);
    setTo(""); setAmount(""); setErrors({});
  };

  const reset = () => { setTo(""); setAmount(""); setErrors({}); };

  return (
    <div className="card card--transfer">
      <div className="card-header">
        <div className="card-icon card-icon--transfer">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="17 1 21 5 17 9"/>
            <path d="M3 11V9a4 4 0 014-4h14"/>
            <polyline points="7 23 3 19 7 15"/>
            <path d="M21 13v2a4 4 0 01-4 4H3"/>
          </svg>
        </div>
        <div>
          <h3 className="card-title">Send / Approve</h3>
          <p className="card-sub">Balance: {parseFloat(balance).toLocaleString(undefined, { maximumFractionDigits: 4 })} {symbol}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-row">
        {(["transfer", "approve"] as Tab[]).map((t) => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? "tab-btn--active" : ""}`}
            onClick={() => { setTab(t); reset(); }}
          >
            {t === "transfer" ? "Transfer" : "Approve Allowance"}
          </button>
        ))}
      </div>

      <div className="card-body">
        <div className="form-group">
          <label className="form-label">
            {tab === "transfer" ? "Recipient" : "Spender"} Address
          </label>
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
            {tab === "transfer" && (
              <button className="btn btn--ghost btn--sm" onClick={() => setAmount(balance)}>
                Max
              </button>
            )}
          </div>
          {errors.amount && <p className="form-error">{errors.amount}</p>}
        </div>

        <button
          className="btn btn--primary btn--full"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <><span className="spinner" /> Processing…</>
          ) : tab === "transfer" ? (
            `Send ${symbol}`
          ) : (
            "Set Allowance"
          )}
        </button>
      </div>
    </div>
  );
};
