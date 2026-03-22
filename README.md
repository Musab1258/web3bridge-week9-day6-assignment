# FaucetToken (FCT)

ERC-20 token on Ethereum with a built-in 24-hour faucet and owner-controlled mint. Deployed to Sepolia testnet with a full React + TypeScript frontend.

---

## Features

| Feature | Detail |
|---|---|
| ERC-20 | Standard transfer, approve, transferFrom |
| MAX_SUPPLY | 10,000,000 FCT hard cap |
| requestToken() | Any address claims 100 FCT every 24 h |
| mint() | Owner-only, respects MAX_SUPPLY |
| Per-user countdown | Live "retry in Xh Ym Zs" per wallet — independent per address |
| Frontend | React + TypeScript + ethers v6 + Vite |
| Tests | 42 tests — all passing |

---

## Stack

- **Smart contract**: Solidity 0.8.20, OpenZeppelin 5
- **Contract tooling**: Hardhat 2 + TypeScript, hardhat-toolbox, typechain
- **Tests**: Mocha + Chai + hardhat-network-helpers (loadFixture, time)
- **Frontend**: React 18, TypeScript, Vite, ethers v6

---

## Project structure

```
faucet-token/
├── contracts/
│   └── FaucetToken.sol          # ERC-20 contract
├── test/
│   └── FaucetToken.test.ts      # 42 TypeScript tests
├── scripts/
│   └── deploy.ts                # TypeScript deploy script
├── typechain-types/             # Auto-generated on `npx hardhat compile`
│   └── FaucetToken.ts
├── hardhat.config.ts
├── tsconfig.json
├── package.json
├── .env.example
└── frontend/
    └── src/
        ├── hooks/
        │   ├── useWallet.ts          # MetaMask connect/disconnect/events
        │   ├── useFaucetToken.ts     # All contract read + write ops
        │   └── useCountdown.ts       # Per-user live countdown timer
        ├── components/
        │   ├── Header.tsx
        │   ├── TokenStats.tsx        # 6 read functions displayed
        │   ├── FaucetCard.tsx        # requestToken + countdown
        │   ├── MintCard.tsx          # Owner-only mint
        │   ├── TransferCard.tsx      # Transfer + Approve tabs
        │   ├── Toast.tsx
        │   └── WalletPrompt.tsx
        ├── config/contract.ts        # ABI + address
        ├── types/index.ts
        ├── App.tsx
        └── styles.css
```

---

## Quick start

```bash
# 1. Install
npm install

# 2. Compile  (also generates typechain-types/)
npx hardhat compile

# 3. Run tests (42/42)
npx hardhat test

# 4a. Deploy locally
npx hardhat node                                         # terminal 1
npx hardhat run scripts/deploy.ts --network localhost    # terminal 2

# 4b. Deploy to Sepolia
cp .env.example .env   # fill in PRIVATE_KEY + SEPOLIA_RPC_URL
npx hardhat run scripts/deploy.ts --network sepolia

# 5. Verify on Etherscan
npx hardhat verify --network sepolia <DEPLOYED_ADDRESS>

# 6. Run the frontend
cp frontend/.env.example frontend/.env
# Set VITE_CONTRACT_ADDRESS=<deployed-address>
cd frontend && npm install && npm run dev
```

---

## Contract API

### Read (5+ functions integrated in UI)
| Function | Returns | Description |
|---|---|---|
| name() | string | Token name |
| symbol() | string | Token symbol |
| totalSupply() | uint256 | Current supply |
| MAX_SUPPLY() | uint256 | Hard cap (10 M FCT) |
| remainingSupply() | uint256 | Tokens left to mint |
| REQUEST_AMOUNT() | uint256 | Faucet grant per call |
| cooldownRemaining(address) | uint256 | Seconds until next claim |
| nextRequestTime(address) | uint256 | Unix ts of next eligible claim |
| balanceOf(address) | uint256 | Wallet balance |
| owner() | address | Contract owner |

### Write (3 required + approve)
| Function | Access | Description |
|---|---|---|
| requestToken() | Anyone | Claim 100 FCT (24 h cooldown) |
| mint(address, uint256) | Owner | Mint up to remaining supply |
| transfer(address, uint256) | Holder | Standard ERC-20 transfer |
| approve(address, uint256) | Holder | Set allowance |

---

## Deploy frontend to Vercel

```bash
cd frontend
npm run build
vercel --prod
# Set env var in Vercel dashboard: VITE_CONTRACT_ADDRESS=0x...
```
