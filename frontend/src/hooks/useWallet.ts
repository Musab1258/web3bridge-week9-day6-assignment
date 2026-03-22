import { useState, useCallback, useEffect } from "react";
import { ethers } from "ethers";
import { SUPPORTED_CHAIN_IDS } from "../config/contract";

interface WalletState {
  account: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  chainId: number | null;
  isConnecting: boolean;
  error: string | null;
}

const INITIAL: WalletState = {
  account: null,
  provider: null,
  signer: null,
  chainId: null,
  isConnecting: false,
  error: null,
};

export function useWallet() {
  const [state, setState] = useState<WalletState>(INITIAL);

  const setPartial = (partial: Partial<WalletState>) =>
    setState((prev) => ({ ...prev, ...partial }));

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setPartial({ error: "MetaMask not detected. Please install it to continue." });
      return;
    }
    setPartial({ isConnecting: true, error: null });
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer  = await provider.getSigner();
      const account = await signer.getAddress();
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);
      setPartial({ provider, signer, account, chainId, isConnecting: false });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Connection failed";
      setPartial({ isConnecting: false, error: msg });
    }
  }, []);

  const disconnect = useCallback(() => setState(INITIAL), []);

  // Reconnect on page load if already authorised
  useEffect(() => {
    if (!window.ethereum) return;
    window.ethereum
      .request({ method: "eth_accounts" })
      .then(async (accounts) => {
        const list = accounts as string[];
        if (list.length === 0) return;
        const provider = new ethers.BrowserProvider(window.ethereum!);
        const signer   = await provider.getSigner();
        const network  = await provider.getNetwork();
        setPartial({ provider, signer, account: list[0], chainId: Number(network.chainId) });
      })
      .catch(() => {});
  }, []);

  // Listen for account / chain changes
  useEffect(() => {
    if (!window.ethereum) return;
    const onAccounts = (accounts: unknown) => {
      const list = accounts as string[];
      if (list.length === 0) disconnect();
      else setPartial({ account: list[0] });
    };
    const onChain = () => window.location.reload();
    window.ethereum.on("accountsChanged", onAccounts);
    window.ethereum.on("chainChanged", onChain);
    return () => {
      window.ethereum?.removeListener("accountsChanged", onAccounts);
      window.ethereum?.removeListener("chainChanged", onChain);
    };
  }, [disconnect]);

  const isWrongNetwork =
    state.chainId !== null && !SUPPORTED_CHAIN_IDS.includes(state.chainId);

  return { ...state, connect, disconnect, isWrongNetwork };
}
