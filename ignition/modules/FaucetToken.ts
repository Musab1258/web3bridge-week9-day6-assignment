import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

/**
 * FaucetToken Ignition deployment module.
 *
 * Deploy:
 *   npx hardhat ignition deploy ./ignition/modules/FaucetToken.ts --network liskSepolia
 *
 * Deploy + verify:
 *   npx hardhat ignition deploy ./ignition/modules/FaucetToken.ts \
 *     --network liskSepolia --verify
 */
const FaucetTokenModule = buildModule("FaucetTokenModule", (m) => {
  // No constructor arguments — the contract deploys itself
  const faucetToken = m.contract("FaucetToken");

  return { faucetToken };
});

export default FaucetTokenModule;
