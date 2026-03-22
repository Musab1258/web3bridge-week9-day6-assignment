/**
 * useWallet — powered by Reown AppKit.
 *
 * AppKit handles wallet detection, WalletConnect QR codes, mobile wallets,
 * multi-wallet EIP-6963 discovery, and account/chain change events.
 *
 * Public interface is kept identical so all other files remain unchanged.
 */
import { useCallback } from "react";
import {
  useAppKitAccount,
  useAppKitNetwork,
  useAppKitProvider,
  useDisconnect,
  useAppKit,
} from "@reown/appkit/react";
import { ethers } from "ethers";
import { SUPPORTED_CHAIN_IDS } from "../config/contract";
import type { EIP1193Provider } from "../types";

export function useWallet() {
  // ── AppKit state ────────────────────────────────────────────────────────
  const { address, isConnected, status } = useAppKitAccount();
  const { chainId }                       = useAppKitNetwork();
  const { walletProvider }               = useAppKitProvider<EIP1193Provider>("eip155");
  const { disconnect: appKitDisconnect } = useDisconnect();
  const { open }                         = useAppKit();

  // ── Derived values ──────────────────────────────────────────────────────
  const account      = isConnected && address ? address : null;
  const isConnecting = status === "connecting" || status === "reconnecting";
  const chainIdNum   = chainId ? Number(chainId) : null;

  // Wrap the AppKit EIP-1193 provider in an ethers BrowserProvider.
  // A new instance is created each render but ethers handles this gracefully.
  const provider =
    walletProvider && isConnected
      ? new ethers.BrowserProvider(walletProvider as ethers.Eip1193Provider)
      : null;

  // useFaucetToken accepts an ethers.JsonRpcSigner | null.
  // We pass `provider` in the signer slot and updated useFaucetToken to call
  // provider.getSigner() itself — so this can stay null safely.
  const signer = null as unknown as ethers.JsonRpcSigner | null;

  // ── Actions ────────────────────────────────────────────────────────────
  const connect    = useCallback(() => { open({ view: "Connect" }); }, [open]);
  const disconnect = useCallback(() => { void appKitDisconnect(); }, [appKitDisconnect]);

  // ── Flags ──────────────────────────────────────────────────────────────
  const isWrongNetwork =
    chainIdNum !== null && !SUPPORTED_CHAIN_IDS.includes(chainIdNum);

  return {
    account,
    provider,
    signer,
    chainId:        chainIdNum,
    isConnecting,
    error:          null,   // AppKit surfaces errors in its own modal UI
    hasWallet:      true,   // AppKit always provides a path (WalletConnect fallback)
    connect,
    disconnect,
    isWrongNetwork,
  };
}
