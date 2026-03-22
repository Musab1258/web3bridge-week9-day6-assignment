import type { FC } from "react";
import type { TokenStats as TStats } from "../types";

interface Props {
  stats: TStats;
  userBalance: string;
  loading: boolean;
}

function fmt(n: string, decimals = 2): string {
  const num = parseFloat(n);
  if (isNaN(num)) return "0";
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(decimals) + "K";
  return num.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function pct(a: string, b: string): number {
  const av = parseFloat(a), bv = parseFloat(b);
  if (!bv) return 0;
  return Math.min(100, (av / bv) * 100);
}

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}

const StatCard: FC<StatCardProps> = ({ label, value, sub, accent }) => (
  <div className={`stat-card ${accent ? "stat-card--accent" : ""}`}>
    <p className="stat-label">{label}</p>
    <p className="stat-value">{value}</p>
    {sub && <p className="stat-sub">{sub}</p>}
  </div>
);

export const TokenStatsPanel: FC<Props> = ({ stats, userBalance, loading }) => {
  if (loading) {
    return (
      <div className="stats-grid">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="stat-card stat-card--skeleton">
            <div className="skeleton-line skeleton-line--sm" />
            <div className="skeleton-line skeleton-line--lg" />
          </div>
        ))}
      </div>
    );
  }

  const mintedPct = pct(stats.totalSupply, stats.maxSupply);

  return (
    <div className="stats-section">
      <h2 className="section-title">
        <span className="section-dot" />
        Token Overview
      </h2>

      <div className="stats-grid">
        {/* 1 — Name + Symbol */}
        <StatCard
          label="Token"
          value={stats.symbol || "—"}
          sub={stats.name || "—"}
          accent
        />

        {/* 2 — Your Balance */}
        <StatCard
          label="Your Balance"
          value={`${fmt(userBalance)} ${stats.symbol}`}
          sub="connected wallet"
        />

        {/* 3 — Total Supply */}
        <StatCard
          label="Total Supply"
          value={`${fmt(stats.totalSupply)} ${stats.symbol}`}
          sub={`of ${fmt(stats.maxSupply)} max`}
        />

        {/* 4 — Remaining Supply */}
        <StatCard
          label="Remaining Supply"
          value={`${fmt(stats.remainingSupply)} ${stats.symbol}`}
          sub="can still be minted"
        />

        {/* 5 — Faucet Amount */}
        <StatCard
          label="Per Request"
          value={`${fmt(stats.requestAmount)} ${stats.symbol}`}
          sub="every 24 hours"
        />

        {/* 6 — Cooldown */}
        <StatCard
          label="Cooldown Period"
          value={`${Math.round(Number(stats.cooldown) / 3600)}h`}
          sub="between requests"
        />
      </div>

      {/* Mint Progress Bar */}
      <div className="progress-wrap">
        <div className="progress-header">
          <span className="progress-label">Supply Minted</span>
          <span className="progress-pct">{mintedPct.toFixed(1)}%</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${mintedPct}%` }}
          />
        </div>
        <div className="progress-footer">
          <span>{fmt(stats.totalSupply)} minted</span>
          <span>{fmt(stats.maxSupply)} max</span>
        </div>
      </div>
    </div>
  );
};
