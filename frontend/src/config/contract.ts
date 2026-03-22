// ─── Paste your deployed contract address here ───────────────────────────────
export const CONTRACT_ADDRESS =
  (import.meta.env.VITE_CONTRACT_ADDRESS as string) || "0x0000000000000000000000000000000000000000";

export const CONTRACT_ABI = [
  // ── Read ──────────────────────────────────────────────────────────────────
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function MAX_SUPPLY() view returns (uint256)",
  "function REQUEST_AMOUNT() view returns (uint256)",
  "function COOLDOWN() view returns (uint256)",
  "function remainingSupply() view returns (uint256)",
  "function nextRequestTime(address account) view returns (uint256)",
  "function cooldownRemaining(address account) view returns (uint256)",
  "function owner() view returns (address)",
  // ── Write ─────────────────────────────────────────────────────────────────
  "function requestToken()",
  "function mint(address to, uint256 amount)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  // ── Events ────────────────────────────────────────────────────────────────
  "event TokensRequested(address indexed requester, uint256 amount, uint256 timestamp)",
  "event TokensMinted(address indexed to, uint256 amount)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
] as const;

export const SEPOLIA_CHAIN_ID = 11155111;
export const SUPPORTED_CHAIN_IDS = [SEPOLIA_CHAIN_ID, 31337]; // Sepolia + Hardhat local
