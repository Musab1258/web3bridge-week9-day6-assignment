import { createAppKit } from "@reown/appkit/react";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import { defineChain } from "@reown/appkit/networks";

// ── Lisk Sepolia (not yet in viem/chains, so we define it manually) ───────────
export const liskSepolia = defineChain({
  id: 4202,
  caipNetworkId: "eip155:4202",
  chainNamespace: "eip155",
  name: "Lisk Sepolia",
  nativeCurrency: { name: "Ethereum", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.sepolia-api.lisk.com"] },
  },
  blockExplorers: {
    default: {
      name: "Blockscout",
      url: "https://sepolia-blockscout.lisk.com",
    },
  },
  testnet: true,
});

// ── Reown project ID ──────────────────────────────────────────────────────────
// Get a free project ID at https://cloud.reown.com
// You can set VITE_REOWN_PROJECT_ID in your .env file.
// A fallback ID is provided so the app works out-of-the-box for development,
// but you should replace it with your own for production.
const projectId =
  (import.meta.env.VITE_REOWN_PROJECT_ID as string) ||
  "b56e18d47c72ab683b10814fe9495694"; // demo key — replace in production

// ── Ethers v6 adapter ─────────────────────────────────────────────────────────
const ethersAdapter = new EthersAdapter();

// ── Initialise AppKit ─────────────────────────────────────────────────────────
export const appKit = createAppKit({
  adapters: [ethersAdapter],
  networks: [liskSepolia],
  projectId,
  metadata: {
    name: "FCT Faucet",
    description: "FaucetToken (FCT) — ERC-20 faucet on Lisk Sepolia",
    url: typeof window !== "undefined" ? window.location.origin : "",
    icons: [],
  },
  features: {
    analytics: false,
    email: false,
    socials: false,
  },
  themeMode: "dark",
  themeVariables: {
    "--w3m-accent": "#6c63ff",
    "--w3m-border-radius-master": "8px",
  },
});
