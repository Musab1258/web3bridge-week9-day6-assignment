import { ethers, network } from "hardhat";
import { writeFileSync }   from "fs";

async function main(): Promise<void> {
  const [deployer] = await ethers.getSigners();
  const balance    = await ethers.provider.getBalance(deployer.address);

  console.log("  Deploying FaucetToken");
  console.log(`    Network  : ${network.name}`);
  console.log(`    Deployer : ${deployer.address}`);
  console.log(`    Balance  : ${ethers.formatEther(balance)} ETH\n`);

  const Factory = await ethers.getContractFactory("FaucetToken");
  const token   = await Factory.deploy();

  process.stdout.write("    Waiting for deployment…");
  await token.waitForDeployment();
  console.log(" ");

  const addr        = await token.getAddress();
  const totalSupply = await token.totalSupply();
  const maxSupply   = await token.MAX_SUPPLY();

  console.log(`  FaucetToken deployed!`);
  console.log(`    Address      : ${addr}`);
  console.log(`    Total Supply : ${ethers.formatEther(totalSupply)} FCT`);
  console.log(`    Max Supply   : ${ethers.formatEther(maxSupply)} FCT`);

  // Persist address so frontend / CI can pick it up
  writeFileSync(
    "deployed-address.json",
    JSON.stringify(
      {
        address:   addr,
        network:   network.name,
        deployer:  deployer.address,
        timestamp: new Date().toISOString(),
      },
      null,
      2
    )
  );

  console.log(`  Next steps:`);
  console.log(`    1. Copy address into frontend/.env:`);
  console.log(`       VITE_CONTRACT_ADDRESS=${addr}`);

  if (network.name === "sepolia") {
    console.log(`   2. Verify on Etherscan:`);
    console.log(`       npx hardhat verify --network sepolia ${addr}`);
    console.log(`   3. Explorer:`);
    console.log(`       https://sepolia.etherscan.io/address/${addr}`);
  }

  console.log();
}

main().catch((error: Error) => {
  console.error("  Deployment failed:", error.message);
  process.exit(1);
});
