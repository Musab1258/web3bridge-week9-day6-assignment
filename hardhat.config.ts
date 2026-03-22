import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@nomicfoundation/hardhat-ignition-ethers";
import * as dotenv from "dotenv";

dotenv.config();

const PRIVATE_KEY        = process.env.PRIVATE_KEY        || "";
const LISK_SEPOLIA_URL   = process.env.LISK_SEPOLIA_URL   || "https://rpc.sepolia-api.lisk.com";
const ETHERSCAN_KEY      = process.env.ETHERSCAN_KEY      || "";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },

  networks: {
    hardhat: {},
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    liskSepolia: {
      url:      LISK_SEPOLIA_URL,
      chainId:  4202,
      accounts: PRIVATE_KEY ? [`0x${PRIVATE_KEY.replace(/^0x/, "")}`] : [],
    },
  },

  // Blockscout verification for Lisk Sepolia
  // hardhat-verify supports Blockscout's Etherscan-compatible API
  etherscan: {
    apiKey: {
      liskSepolia: ETHERSCAN_KEY,
    },
    customChains: [
      {
        network:   "liskSepolia",
        chainId:   4202,
        urls: {
          apiURL:     "https://sepolia-blockscout.lisk.com/api",
          browserURL: "https://sepolia-blockscout.lisk.com",
        },
      },
    ],
  },

  // Ignition deployment journal directory
  ignition: {
    blockPollingInterval: 1_000,    // ms between block polls
    timeBeforeBumpingFees: 3 * 60 * 1_000,   // 3 min before gas bump
    maxFeeBumps: 4,
  },
};

export default config;
