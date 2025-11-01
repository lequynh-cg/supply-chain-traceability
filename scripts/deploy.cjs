const hre = require("hardhat");
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying SupplyChainTraceability to Celo...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📍 Deploying from address:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "CELO\n");

  // Deploy contract
  console.log("📦 Deploying SupplyChainTraceability contract...");
  const SupplyChainTraceability = await ethers.getContractFactory("SupplyChainTraceability");
  const supplyChain = await SupplyChainTraceability.deploy();

  await supplyChain.waitForDeployment();
  const contractAddress = await supplyChain.getAddress();

  console.log("✅ SupplyChainTraceability deployed to:", contractAddress);
  console.log("📊 Transaction hash:", supplyChain.deploymentTransaction().hash);

  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log("🌐 Network:", network.name);
  console.log("🔗 Chain ID:", network.chainId.toString());

  // Get contract stats
  const totalProducts = await supplyChain.totalProducts();
  const totalStakeholders = await supplyChain.totalStakeholders();
  const platformFee = await supplyChain.platformFeePercent();
  const accumulatedFees = await supplyChain.accumulatedFees();

  console.log("\n📈 Initial Contract State:");
  console.log("   Total Products:", totalProducts.toString());
  console.log("   Total Stakeholders:", totalStakeholders.toString());
  console.log("   Platform Fee:", Number(platformFee) / 100 + "%");
  console.log("   Accumulated Fees:", ethers.formatEther(accumulatedFees), "CELO");

  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId.toString(),
    contractAddress: contractAddress,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    blockExplorer:
      network.chainId === 11142220n
        ? `https://sepolia.celoscan.io/address/${contractAddress}`
        : `https://celoscan.io/address/${contractAddress}`,
    transactionHash: supplyChain.deploymentTransaction().hash,
  };

  // Determine network name for filename
  let networkName = "local";
  if (network.chainId === 11142220n) {
    networkName = "celoSepolia";
  } else if (network.chainId === 42220n) {
    networkName = "celo";
  }

  const deploymentPath = path.join(
    process.cwd(),
    `deployment-${networkName}.json`
  );
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n💾 Deployment info saved to: deployment-${networkName}.json`);

  console.log("\n🔍 View on Block Explorer:");
  console.log(deploymentInfo.blockExplorer);

  console.log("\n✨ Deployment complete!\n");

  // Print next steps
  console.log("📝 Next Steps:");
  console.log("1. Verify contract on Celoscan:");
  console.log(`   npx hardhat verify --network ${networkName} ${contractAddress}`);
  console.log("\n2. Register as a stakeholder:");
  console.log(`   await contract.registerStakeholder("Farm Name", 0, "Location", "Organic Cert")`);
  console.log("   Role types: 0=Producer, 1=Processor, 2=Distributor, 3=Retailer, 4=Consumer, 5=QualityInspector");
  console.log("\n3. Create a product:");
  console.log(`   await contract.createProduct("Product", "Fresh Produce", "Origin", 100, "kg", ethers.parseEther("10"), futureDate, "ipfs://...", { value: ethers.parseEther("10") })`);
  console.log("\n4. Add checkpoints to track product:");
  console.log(`   await contract.addCheckpoint(productId, checkpointType, "Location", "Notes", "ipfs://proof", temp, humidity)`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
