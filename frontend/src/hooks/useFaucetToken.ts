import { useState, useEffect, useCallback, useRef } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../config/contract";
import type { TokenStats, UserInfo, TxStatus, WriteOp } from "../types";

const ZERO_STATS: TokenStats = {
  name: "",
  symbol: "",
  decimals: 18,
  totalSupply: "0",
  maxSupply: "0",
  remainingSupply: "0",
  requestAmount: "0",
  owner: "",
  cooldown: "86400",
};

const ZERO_USER: UserInfo = {
  balance: "0",
  cooldownRemaining: 0,
  nextRequestTime: 0,
  allowance: "0",
};

function parseError(e: unknown): string {
  if (e instanceof Error) {
    // Surface friendly custom-error names from ethers v6
    const reason =
      (e as { reason?: string }).reason ||
      (e as { shortMessage?: string }).shortMessage ||
      e.message;
    if (reason.includes("CooldownNotExpired")) return "You are still in cooldown. Please wait.";
    if (reason.includes("ExceedsMaxSupply"))   return "Max supply reached — no more tokens can be minted.";
    if (reason.includes("ZeroAmount"))         return "Amount must be greater than zero.";
    if (reason.includes("ZeroAddress"))        return "Recipient address cannot be zero.";
    if (reason.includes("OwnableUnauthorized")) return "Only the contract owner can do this.";
    if (reason.includes("user rejected"))      return "Transaction rejected in wallet.";
    return reason.length < 120 ? reason : "Transaction failed. Check the console for details.";
  }
  return "Unknown error.";
}

export function useFaucetToken(
  provider: ethers.BrowserProvider | null,
  _signer: ethers.JsonRpcSigner | null,  // kept for API compat, we derive it ourselves
  account: string | null
) {
  const [stats, setStats]         = useState<TokenStats>(ZERO_STATS);
  const [userInfo, setUserInfo]   = useState<UserInfo>(ZERO_USER);
  const [txStatus, setTxStatus]   = useState<TxStatus | null>(null);
  const [loading, setLoading]     = useState<WriteOp>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const txTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-clear txStatus after 6 s
  const flash = useCallback((status: TxStatus) => {
    setTxStatus(status);
    if (txTimeoutRef.current) clearTimeout(txTimeoutRef.current);
    txTimeoutRef.current = setTimeout(() => setTxStatus(null), 6000);
  }, []);

  // ── Read contract ──────────────────────────────────────────────────────────
  const readContract = useCallback(() => {
    if (!provider) return null;
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
  }, [provider]);

  const writeContract = useCallback(async () => {
    if (!provider) return null;
    const s = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, s);
  }, [provider]);

  const fetchStats = useCallback(async () => {
    const c = readContract();
    if (!c) return;
    try {
      const [name, sym, dec, total, max, rem, reqAmt, ownerAddr, cool] =
        await Promise.all([
          c.name(),
          c.symbol(),
          c.decimals(),
          c.totalSupply(),
          c.MAX_SUPPLY(),
          c.remainingSupply(),
          c.REQUEST_AMOUNT(),
          c.owner(),
          c.COOLDOWN(),
        ]);
      setStats({
        name,
        symbol: sym,
        decimals: Number(dec),
        totalSupply: ethers.formatUnits(total, dec),
        maxSupply:   ethers.formatUnits(max, dec),
        remainingSupply: ethers.formatUnits(rem, dec),
        requestAmount:   ethers.formatUnits(reqAmt, dec),
        owner: (ownerAddr as string).toLowerCase(),
        cooldown: cool.toString(),
      });
    } catch {
      // silently ignore — contract may not be deployed on this network
    } finally {
      setStatsLoading(false);
    }
  }, [readContract]);

  const fetchUserInfo = useCallback(async () => {
    const c = readContract();
    if (!c || !account) return;
    try {
      const [bal, cd, nrt] = await Promise.all([
        c.balanceOf(account),
        c.cooldownRemaining(account),
        c.nextRequestTime(account),
      ]);
      setUserInfo({
        balance:          ethers.formatUnits(bal, stats.decimals || 18),
        cooldownRemaining: Number(cd),
        nextRequestTime:   Number(nrt),
        allowance: "0",
      });
    } catch {/* */}
  }, [readContract, account, stats.decimals]);

  // Initial load
  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchUserInfo(); }, [fetchUserInfo]);

  // ── Write: requestToken ────────────────────────────────────────────────────
  const requestToken = useCallback(async () => {
    const c = await writeContract();
    if (!c) return;
    setLoading("requestToken");
    try {
      const tx = await c.requestToken();
      flash({ type: "pending", message: "Transaction submitted — waiting for confirmation…" });
      await tx.wait();
      flash({ type: "success", message: `🎉 Claimed ${stats.requestAmount} ${stats.symbol}!` });
      await Promise.all([fetchStats(), fetchUserInfo()]);
    } catch (e) {
      flash({ type: "error", message: parseError(e) });
    } finally {
      setLoading(null);
    }
  }, [writeContract, stats.requestAmount, stats.symbol, flash, fetchStats, fetchUserInfo]);

  // ── Write: mint ────────────────────────────────────────────────────────────
  const mint = useCallback(async (to: string, amount: string) => {
    const c = await writeContract();
    if (!c) return;
    setLoading("mint");
    try {
      const parsed = ethers.parseUnits(amount, stats.decimals);
      const tx = await c.mint(to, parsed);
      flash({ type: "pending", message: "Mint submitted — waiting…" });
      await tx.wait();
      flash({ type: "success", message: `✅ Minted ${amount} ${stats.symbol} to ${to.slice(0, 6)}…${to.slice(-4)}` });
      await fetchStats();
    } catch (e) {
      flash({ type: "error", message: parseError(e) });
    } finally {
      setLoading(null);
    }
  }, [writeContract, stats.decimals, stats.symbol, flash, fetchStats]);

  // ── Write: transfer ────────────────────────────────────────────────────────
  const transfer = useCallback(async (to: string, amount: string) => {
    const c = await writeContract();
    if (!c) return;
    setLoading("transfer");
    try {
      const parsed = ethers.parseUnits(amount, stats.decimals);
      const tx = await c.transfer(to, parsed);
      flash({ type: "pending", message: "Transfer submitted — waiting…" });
      await tx.wait();
      flash({ type: "success", message: `✅ Sent ${amount} ${stats.symbol} to ${to.slice(0, 6)}…${to.slice(-4)}` });
      await Promise.all([fetchStats(), fetchUserInfo()]);
    } catch (e) {
      flash({ type: "error", message: parseError(e) });
    } finally {
      setLoading(null);
    }
  }, [writeContract, stats.decimals, stats.symbol, flash, fetchStats, fetchUserInfo]);

  // ── Write: approve ────────────────────────────────────────────────────────
  const approve = useCallback(async (spender: string, amount: string) => {
    const c = await writeContract();
    if (!c) return;
    setLoading("approve");
    try {
      const parsed = ethers.parseUnits(amount, stats.decimals);
      const tx = await c.approve(spender, parsed);
      flash({ type: "pending", message: "Approve submitted — waiting…" });
      await tx.wait();
      flash({ type: "success", message: `✅ Approved ${amount} ${stats.symbol} for ${spender.slice(0, 6)}…${spender.slice(-4)}` });
    } catch (e) {
      flash({ type: "error", message: parseError(e) });
    } finally {
      setLoading(null);
    }
  }, [writeContract, stats.decimals, stats.symbol, flash]);

  return {
    // State
    stats,
    userInfo,
    txStatus,
    loading,
    statsLoading,
    isOwner: account?.toLowerCase() === stats.owner,
    // Actions
    requestToken,
    mint,
    transfer,
    approve,
    refetch: useCallback(async () => {
      await Promise.all([fetchStats(), fetchUserInfo()]);
    }, [fetchStats, fetchUserInfo]),
  };
}
